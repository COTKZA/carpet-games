import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class ExecuteDrawDto {
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'กรุณาเลือกของรางวัล' })
  prizeId: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'จำนวนที่สุ่มต้องอย่างน้อย 1 คน' })
  @Max(50, { message: 'สุ่มได้ครั้งละไม่เกิน 50 คน' })
  count?: number;

  @IsOptional()
  @IsIn(['checked_in', 'both', 'online', 'participants'])
  mode?: 'checked_in' | 'both' | 'online' | 'participants';

  @IsOptional()
  @IsBoolean()
  includeAllUsers?: boolean;

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  roomId?: number | null;

  @IsOptional()
  @IsBoolean()
  excludeAdmins?: boolean;

  @IsOptional()
  @IsBoolean()
  excludePreviousWinners?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  department?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(1000)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  excludedUserIds?: number[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(1000)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  includedUserIds?: number[];
}
