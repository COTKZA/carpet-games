import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePrizeDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อของรางวัล' })
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'จำนวนรางวัลต้องอย่างน้อย 1 ชิ้น' })
  @Max(1000, { message: 'จำนวนรางวัลต้องไม่เกิน 1,000 ชิ้น' })
  quantity: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
