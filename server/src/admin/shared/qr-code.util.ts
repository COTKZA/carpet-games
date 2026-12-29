import { BadRequestException } from '@nestjs/common';
import QRCode from 'qrcode';

export function resolveSafeBaseUrl(requestedBaseUrl?: string): string {
  const raw =
    requestedBaseUrl?.trim() ||
    process.env.FRONTEND_URL?.trim() ||
    'http://localhost:5173';

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new BadRequestException(
      'รูปแบบ Base URL ไม่ถูกต้อง (ต้องขึ้นต้นด้วย http:// หรือ https://)',
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new BadRequestException(
      'Base URL ต้องใช้โปรโตคอล http:// หรือ https:// เท่านั้น',
    );
  }

  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  return `${parsed.origin}${cleanPath}`;
}

export async function createQrSvgDataUrl(content: string): Promise<string> {
  const svg = await QRCode.toString(content, {
    type: 'svg',
    width: 540,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1e2436',
      light: '#ffffff',
    },
  });
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

export async function createRoomJoinQr(
  room: { code: string; title: string },
  rawBaseUrl?: string,
) {
  const joinUrl = `${resolveSafeBaseUrl(rawBaseUrl)}/join/${encodeURIComponent(room.code)}`;

  return {
    code: room.code,
    title: room.title,
    joinUrl,
    qrDataUrl: await createQrSvgDataUrl(joinUrl),
  };
}

export async function createPerformanceVoteQr(rawBaseUrl?: string) {
  const voteUrl = `${resolveSafeBaseUrl(rawBaseUrl)}/performance-vote`;
  return { voteUrl, qrDataUrl: await createQrSvgDataUrl(voteUrl) };
}
