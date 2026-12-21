import { randomUUID } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  type ExceptionFilter,
  HttpStatus,
  Injectable,
  Logger,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import type { Response } from 'express';
import multer from 'multer';
import sharp from 'sharp';

const ALLOWED_QUIZ_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const ALLOWED_QUIZ_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

const ALLOWED_SHARP_FORMATS = new Set(['png', 'jpeg', 'webp']);

export const MAX_QUIZ_IMAGE_BYTES = 10 * 1024 * 1024;
export const QUIZ_UPLOADS_URL_PREFIX = '/api/uploads/quizzes/';

export const INVALID_QUIZ_IMAGE_TYPE_MESSAGE =
  'รองรับเฉพาะไฟล์รูปภาพนามสกุล PNG, JPG, JPEG และ WebP เท่านั้น';
export const QUIZ_IMAGE_TOO_LARGE_MESSAGE =
  'ขนาดไฟล์รูปภาพต้องไม่เกิน 10 MB';

export const QUIZ_IMAGE_MULTER_OPTIONS: MulterOptions = {
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_QUIZ_IMAGE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const ext = extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (
      !ALLOWED_QUIZ_IMAGE_EXTENSIONS.has(ext) ||
      !ALLOWED_QUIZ_IMAGE_MIME_TYPES.has(mime)
    ) {
      callback(new BadRequestException(INVALID_QUIZ_IMAGE_TYPE_MESSAGE), false);
      return;
    }

    callback(null, true);
  },
};

@Catch(PayloadTooLargeException)
export class QuizUploadExceptionFilter implements ExceptionFilter {
  catch(_exception: PayloadTooLargeException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(HttpStatus.PAYLOAD_TOO_LARGE).json({
      statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
      message: QUIZ_IMAGE_TOO_LARGE_MESSAGE,
      error: 'Payload Too Large',
    });
  }
}

@Injectable()
export class QuizImageService {
  private readonly logger = new Logger(QuizImageService.name);

  getUploadsDir(): string {
    return resolve(process.cwd(), 'uploads', 'quizzes');
  }

  async saveAsWebp(file: Express.Multer.File): Promise<string> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('ไฟล์รูปภาพไม่ถูกต้อง กรุณาเลือกไฟล์ใหม่');
    }

    if (
      file.size > MAX_QUIZ_IMAGE_BYTES ||
      file.buffer.length > MAX_QUIZ_IMAGE_BYTES
    ) {
      throw new PayloadTooLargeException(QUIZ_IMAGE_TOO_LARGE_MESSAGE);
    }

    const ext = extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (
      !ALLOWED_QUIZ_IMAGE_EXTENSIONS.has(ext) ||
      !ALLOWED_QUIZ_IMAGE_MIME_TYPES.has(mime)
    ) {
      throw new BadRequestException(INVALID_QUIZ_IMAGE_TYPE_MESSAGE);
    }

    let format: string | undefined;
    try {
      const metadata = await sharp(file.buffer).metadata();
      format = metadata.format;
    } catch {
      throw new BadRequestException(
        'ไม่สามารถประมวลผลไฟล์รูปภาพได้ กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง',
      );
    }

    if (!format || !ALLOWED_SHARP_FORMATS.has(format)) {
      throw new BadRequestException(INVALID_QUIZ_IMAGE_TYPE_MESSAGE);
    }

    const uploadsDir = this.getUploadsDir();
    await mkdir(uploadsDir, { recursive: true });

    const filename = `quiz-${Date.now()}-${randomUUID()}.webp`;
    const outputPath = join(uploadsDir, filename);

    try {
      await sharp(file.buffer)
        .rotate()
        .resize({
          width: 1600,
          height: 1200,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toFile(outputPath);
    } catch {
      throw new BadRequestException(
        'ไม่สามารถแปลงไฟล์รูปภาพเป็น WebP ได้ กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง',
      );
    }

    return `${QUIZ_UPLOADS_URL_PREFIX}${filename}`;
  }

  async deleteImageByUrl(imageUrl: string | null | undefined): Promise<void> {
    if (!imageUrl || !imageUrl.startsWith(QUIZ_UPLOADS_URL_PREFIX)) {
      return;
    }

    const rawName = imageUrl.slice(QUIZ_UPLOADS_URL_PREFIX.length);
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
        this.logger.warn(`Failed to delete quiz image ${safeName}`);
      }
    }
  }
}
