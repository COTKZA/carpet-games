import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function parseChoicesInput(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        return value;
      }
    }
  }
  return value;
}

function parseOptionalBoolean(value: unknown): unknown {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return value;
}

export class CreateQuestionDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกข้อความคำถาม' })
  text: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => parseOptionalBoolean(value))
  @IsBoolean()
  removeImage?: boolean;

  @Transform(({ value }: { value: unknown }) => parseChoicesInput(value))
  @IsArray()
  @ArrayMinSize(4, { message: 'ต้องมีตัวเลือกคำตอบครบ 4 ข้อ' })
  @ArrayMaxSize(4, { message: 'ต้องมีตัวเลือกคำตอบครบ 4 ข้อ' })
  @IsString({ each: true })
  @IsNotEmpty({ each: true, message: 'กรุณากรอกตัวเลือกคำตอบให้ครบทั้ง 4 ข้อ' })
  choices: [string, string, string, string];

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  correctIndex: number;

  @Type(() => Number)
  @IsInt()
  @Min(5, { message: 'เวลาตอบต้องอย่างน้อย 5 วินาที' })
  @Max(300, { message: 'เวลาตอบต้องไม่เกิน 300 วินาที' })
  timeLimitSec: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(100)
  @Max(10000)
  basePoints?: number;
}
