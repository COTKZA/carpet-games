import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateTableDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุชื่อโต๊ะ' })
  @MaxLength(20, { message: 'ชื่อโต๊ะต้องไม่เกิน 20 ตัวอักษร' })
  @Matches(/^[A-Za-z0-9_-]+$/, {
    message: 'ชื่อโต๊ะใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข - และ _',
  })
  code: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุแถวหรือโซน' })
  @MaxLength(20, { message: 'ชื่อโซนต้องไม่เกิน 20 ตัวอักษร' })
  zone: string;

  @IsInt({ message: 'ลำดับแถวต้องเป็นจำนวนเต็ม' })
  @Min(1, { message: 'ลำดับแถวต้องมากกว่าหรือเท่ากับ 1' })
  @Max(999, { message: 'ลำดับแถวต้องไม่เกิน 999' })
  rowNumber: number;

  @IsOptional()
  @IsInt({ message: 'จำนวนเก้าอี้ต้องเป็นจำนวนเต็ม' })
  @Min(1, { message: 'จำนวนเก้าอี้ต้องมีอย่างน้อย 1 ตัว' })
  @Max(20, { message: 'จำนวนเก้าอี้ต่อโต๊ะไม่เกิน 20 ตัว' })
  capacity?: number;
}
