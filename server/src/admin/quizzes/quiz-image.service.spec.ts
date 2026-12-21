import { access, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import {
  BadRequestException,
  PayloadTooLargeException,
} from '@nestjs/common';
import sharp from 'sharp';
import {
  MAX_QUIZ_IMAGE_BYTES,
  QUIZ_UPLOADS_URL_PREFIX,
  QuizImageService,
} from './quiz-image.service.js';

describe('QuizImageService', () => {
  const service = new QuizImageService();
  const createdUrls: string[] = [];

  afterEach(async () => {
    while (createdUrls.length > 0) {
      const url = createdUrls.pop();
      if (url) {
        await service.deleteImageByUrl(url);
      }
    }
  });

  it.each([
    { ext: 'png', mime: 'image/png', format: 'png' as const },
    { ext: 'jpg', mime: 'image/jpeg', format: 'jpeg' as const },
    { ext: 'jpeg', mime: 'image/jpeg', format: 'jpeg' as const },
    { ext: 'webp', mime: 'image/webp', format: 'webp' as const },
  ])(
    'converts an uploaded $ext image into a valid .webp file and deletes it cleanly',
    async ({ ext, mime, format }) => {
      const baseImage = sharp({
        create: {
          width: 80,
          height: 60,
          channels: 3,
          background: { r: 50, g: 59, b: 85 },
        },
      });

      const buffer =
        format === 'png'
          ? await baseImage.png().toBuffer()
          : format === 'jpeg'
            ? await baseImage.jpeg().toBuffer()
            : await baseImage.webp().toBuffer();

      const mockFile = {
        fieldname: 'image',
        originalname: `question.${ext}`,
        encoding: '7bit',
        mimetype: mime,
        size: buffer.length,
        buffer,
      } as Express.Multer.File;

      const imageUrl = await service.saveAsWebp(mockFile);
      createdUrls.push(imageUrl);

      expect(imageUrl.startsWith(QUIZ_UPLOADS_URL_PREFIX)).toBe(true);
      expect(imageUrl.endsWith('.webp')).toBe(true);

      const filePath = join(service.getUploadsDir(), basename(imageUrl));
      const savedBytes = await readFile(filePath);
      expect(savedBytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(savedBytes.subarray(8, 12).toString('ascii')).toBe('WEBP');

      await service.deleteImageByUrl(imageUrl);
      await expect(access(filePath)).rejects.toThrow();
    },
  );

  it('rejects unsupported file extensions such as gif', async () => {
    const gifBuffer = await sharp({
      create: {
        width: 32,
        height: 32,
        channels: 3,
        background: { r: 10, g: 20, b: 30 },
      },
    })
      .gif()
      .toBuffer();

    const mockFile = {
      fieldname: 'image',
      originalname: 'animated.gif',
      encoding: '7bit',
      mimetype: 'image/gif',
      size: gifBuffer.length,
      buffer: gifBuffer,
    } as Express.Multer.File;

    await expect(service.saveAsWebp(mockFile)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects disguised non-allowed format renamed to .png', async () => {
    const gifBuffer = await sharp({
      create: {
        width: 32,
        height: 32,
        channels: 3,
        background: { r: 10, g: 20, b: 30 },
      },
    })
      .gif()
      .toBuffer();

    const mockFile = {
      fieldname: 'image',
      originalname: 'fake.png',
      encoding: '7bit',
      mimetype: 'image/png',
      size: gifBuffer.length,
      buffer: gifBuffer,
    } as Express.Multer.File;

    await expect(service.saveAsWebp(mockFile)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects files larger than 10 MB', async () => {
    const mockFile = {
      fieldname: 'image',
      originalname: 'huge.png',
      encoding: '7bit',
      mimetype: 'image/png',
      size: MAX_QUIZ_IMAGE_BYTES + 1,
      buffer: Buffer.alloc(16),
    } as Express.Multer.File;

    await expect(service.saveAsWebp(mockFile)).rejects.toThrow(
      PayloadTooLargeException,
    );
  });
});
