import { randomUUID } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import multer from 'multer';
import sharp from 'sharp';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export const MAX_VOTE_IMAGE_BYTES = 10 * 1024 * 1024;
export const VOTE_UPLOADS_URL_PREFIX = '/api/uploads/votes/';

export const VOTE_IMAGE_MULTER_OPTIONS: MulterOptions = {
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_VOTE_IMAGE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      callback(
        new BadRequestException(
          'รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WebP, GIF หรือ AVIF เท่านั้น',
        ),
        false,
      );
      return;
    }
    callback(null, true);
  },
};

@Injectable()
export class VoteImageService {
  private readonly logger = new Logger(VoteImageService.name);

  getUploadsDir(): string {
    return resolve(process.cwd(), 'uploads', 'votes');
  }

  async saveAsWebp(file: Express.Multer.File): Promise<string> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('กรุณาอัปโหลดรูปภาพผู้เข้าโหวต');
    }

    const uploadsDir = this.getUploadsDir();
    await mkdir(uploadsDir, { recursive: true });

    const filename = `vote-${Date.now()}-${randomUUID()}.webp`;
    const outputPath = join(uploadsDir, filename);

    try {
      await sharp(file.buffer)
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toFile(outputPath);
    } catch {
      throw new BadRequestException(
        'ไม่สามารถประมวลผลไฟล์รูปภาพได้ กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง',
      );
    }

    return `${VOTE_UPLOADS_URL_PREFIX}${filename}`;
  }

  async deleteImageByUrl(imageUrl: string | null | undefined): Promise<void> {
    if (!imageUrl || !imageUrl.startsWith(VOTE_UPLOADS_URL_PREFIX)) {
      return;
    }

    const rawName = imageUrl.slice(VOTE_UPLOADS_URL_PREFIX.length);
    const safeName = basename(rawName);
    if (!safeName || safeName !== rawName || !safeName.endsWith('.webp')) {
      return;
    }

    const uploadsDir = this.getUploadsDir();
    const targetPath = resolve(uploadsDir, safeName);
    if (!targetPath.startsWith(uploadsDir)) {
      return;
    }

    try {
      await unlink(targetPath);
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code !== 'ENOENT') {
        this.logger.warn(`Failed to delete vote image ${safeName}`);
      }
    }
  }
}
