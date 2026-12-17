import { access, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';
import {
  VOTE_UPLOADS_URL_PREFIX,
  VoteImageService,
} from './vote-image.service.js';

describe('VoteImageService', () => {
  const service = new VoteImageService();
  const createdUrls: string[] = [];

  afterEach(async () => {
    while (createdUrls.length > 0) {
      const url = createdUrls.pop();
      if (url) {
        await service.deleteImageByUrl(url);
      }
    }
  });

  it('converts an uploaded PNG buffer into a valid .webp file and can delete it', async () => {
    const pngBuffer = await sharp({
      create: {
        width: 64,
        height: 48,
        channels: 3,
        background: { r: 50, g: 59, b: 85 },
      },
    })
      .png()
      .toBuffer();

    const mockFile = {
      fieldname: 'image',
      originalname: 'photo.png',
      encoding: '7bit',
      mimetype: 'image/png',
      size: pngBuffer.length,
      buffer: pngBuffer,
    } as Express.Multer.File;

    const imageUrl = await service.saveAsWebp(mockFile);
    createdUrls.push(imageUrl);

    expect(imageUrl.startsWith(VOTE_UPLOADS_URL_PREFIX)).toBe(true);
    expect(imageUrl.endsWith('.webp')).toBe(true);

    const filePath = join(service.getUploadsDir(), basename(imageUrl));
    const savedBytes = await readFile(filePath);
    // WebP magic header: "RIFF" at 0..4 and "WEBP" at 8..12
    expect(savedBytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(savedBytes.subarray(8, 12).toString('ascii')).toBe('WEBP');

    await service.deleteImageByUrl(imageUrl);
    await expect(access(filePath)).rejects.toThrow();
  });
});
