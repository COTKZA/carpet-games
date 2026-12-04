import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อห้องเล่นเกม' })
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'กรุณาเลือกชุดคำถาม' })
  quizSetId: number;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(2, { message: 'จำนวนผู้เล่นสูงสุดต้องอย่างน้อย 2 คน' })
  @Max(1000)
  maxPlayers?: number | null;

  @Type(() => Number)
  @IsInt()
  @Min(5, { message: 'เวลาตอบต่อข้อต้องอย่างน้อย 5 วินาที' })
  @Max(300, { message: 'เวลาตอบต่อข้อต้องไม่เกิน 300 วินาที' })
  timePerQuestion: number;

  @IsOptional()
  @IsIn(['open', 'upcoming'])
  status?: 'open' | 'upcoming';

  @IsOptional()
  @IsString()
  @MaxLength(30)
  coverTheme?: string;

  @IsOptional()
  @IsIn(['sparkles', 'shield', 'zap', 'palette'])
  icon?: 'sparkles' | 'shield' | 'zap' | 'palette';
}
