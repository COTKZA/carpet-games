import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { PrismaClient } from '../generated/prisma/client.js';

function getArgValue(prefix: string): string | undefined {
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
}

function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function renderLabeledQrPng(
  checkinUrl: string,
  code: string,
  zone: string,
): Promise<Buffer> {
  const width = 680;
  const height = 800;
  const qrSize = 540;
  const qrOffset = Math.round((width - qrSize) / 2);

  const rawQr = await QRCode.toBuffer(checkinUrl, {
    type: 'png',
    width: qrSize,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#1e2436', light: '#ffffff' },
  });

  const resizedQr = await sharp(rawQr)
    .resize(qrSize, qrSize, { kernel: sharp.kernel.nearest })
    .png()
    .toBuffer();

  const labelSvg = Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="28" fill="#ffffff" stroke="#d6dce8" stroke-width="4"/>
      <line x1="64" y1="612" x2="${width - 64}" y2="612" stroke="#e3e7f1" stroke-width="2"/>
      <text x="${width / 2}" y="694" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="700" fill="#1e2436">TABLE ${escapeSvgText(code)}</text>
      <text x="${width / 2}" y="746" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="600" fill="#525a6e">ZONE ${escapeSvgText(zone)} • SCAN TO CHECK IN</text>
    </svg>`,
  );

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([
      { input: labelSvg, top: 0, left: 0 },
      { input: resizedQr, top: 48, left: qrOffset },
    ])
    .png()
    .toBuffer();
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured in server/.env');
  }

  const baseUrlRaw =
    getArgValue('--base-url=') ||
    process.env.FRONTEND_URL ||
    'http://localhost:5173';
  const baseUrl = baseUrlRaw.replace(/\/+$/, '');
  const outDir = join(process.cwd(), 'uploads', 'qr-codes');
  mkdirSync(outDir, { recursive: true });

  const adapter = new PrismaMariaDb(databaseUrl);
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$connect();
    const tables = await prisma.event_tables.findMany({
      orderBy: [{ zone: 'asc' }, { row_number: 'asc' }, { code: 'asc' }],
      select: { code: true, zone: true, qr_token: true },
    });

    for (const table of tables) {
      const checkinUrl = `${baseUrl}/checkin/${encodeURIComponent(table.code)}?t=${encodeURIComponent(table.qr_token)}`;
      const buffer = await renderLabeledQrPng(
        checkinUrl,
        table.code,
        table.zone,
      );
      writeFileSync(join(outDir, `QR-Table-${table.code}.png`), buffer);
    }

    console.log(
      `Exported ${tables.length} labeled QR PNG files to ${outDir} (baseUrl=${baseUrl})`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Failed to export QR codes:', err);
  process.exit(1);
});
