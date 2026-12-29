import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';
import { INVALID_QUIZ_IMAGE_TYPE_MESSAGE } from '../quizzes/quiz-image.service.js';

const URL_PREFIX = '/api/uploads/performance-teams/';
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);
const MAX_SIDE_PX = 1200;

@Injectable()
export class PerformanceTeamImageService {
  private readonly logger = new Logger(PerformanceTeamImageService.name);

  getUploadsDir(): string {
    return resolve(process.cwd(), 'uploads', 'performance-teams');
  }

  async saveAsWebp(file: Express.Multer.File): Promise<string> {
    const uploadsDir = this.getUploadsDir();
    const filename = `team-${Date.now()}-${randomUUID()}.webp`;

    let output: Buffer;
    try {
      // ตรวจชนิดจากเนื้อไฟล์จริง ไม่เชื่อนามสกุลที่ส่งมา
      const { format } = await sharp(file.buffer).metadata();
      if (!ALLOWED_FORMATS.has(format)) {
        throw new BadRequestException(INVALID_QUIZ_IMAGE_TYPE_MESSAGE);
      }
      output = await sharp(file.buffer)
        .rotate()
        .resize({
          width: MAX_SIDE_PX,
          height: MAX_SIDE_PX,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(
        'ไม่สามารถประมวลผลไฟล์รูปภาพได้ กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง',
      );
    }

    await mkdir(uploadsDir, { recursive: true });
    await writeFile(join(uploadsDir, filename), output);
    return `${URL_PREFIX}${filename}`;
  }

  async deleteImageByUrl(imageUrl: string | null): Promise<void> {
    if (!imageUrl?.startsWith(URL_PREFIX)) return;

    const filename = basename(imageUrl);
    try {
      await unlink(join(this.getUploadsDir(), filename));
    } catch (error: unknown) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        this.logger.warn(`Failed to delete team image ${filename}`);
      }
    }
  }
}
