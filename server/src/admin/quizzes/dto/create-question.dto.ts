import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateQuestionDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกข้อความคำถาม' })
  text: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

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
