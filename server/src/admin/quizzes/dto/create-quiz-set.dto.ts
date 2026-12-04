import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateQuizSetDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อชุดคำถาม' })
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกหมวดหมู่' })
  @MaxLength(100)
  category: string;

  @IsOptional()
  @IsString()
  description?: string;

  @Type(() => Number)
  @IsInt()
  @Min(5, { message: 'เวลาตอบเริ่มต้นต้องอย่างน้อย 5 วินาที' })
  @Max(300, { message: 'เวลาตอบเริ่มต้นต้องไม่เกิน 300 วินาที' })
  defaultTimeSec: number;
}
