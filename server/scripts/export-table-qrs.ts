import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import QRCode from 'qrcode';
import { PrismaClient } from '../generated/prisma/client.js';

function getArgValue(prefix: string): string | undefined {
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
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
      select: { code: true, qr_token: true },
    });

    for (const table of tables) {
      const checkinUrl = `${baseUrl}/checkin/${encodeURIComponent(table.code)}?t=${encodeURIComponent(table.qr_token)}`;
      const buffer = await QRCode.toBuffer(checkinUrl, {
        type: 'png',
        width: 640,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: { dark: '#1e2436', light: '#ffffff' },
      });
      writeFileSync(join(outDir, `QR-Table-${table.code}.png`), buffer);
    }

    console.log(
      `Exported ${tables.length} QR PNG files to ${outDir} (baseUrl=${baseUrl})`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Failed to export QR codes:', err);
  process.exit(1);
});
