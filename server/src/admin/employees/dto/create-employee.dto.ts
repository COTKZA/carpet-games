import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateEmployeeDto {
  @Transform(trimString)
  @IsString({ message: 'รหัสพนักงานต้องเป็นข้อความ' })
  @IsNotEmpty({ message: 'กรุณากรอกรหัสพนักงาน' })
  @MaxLength(10, { message: 'รหัสพนักงานต้องไม่เกิน 10 ตัวอักษร' })
  employeeId: string;

  @Transform(trimString)
  @IsString({ message: 'ชื่อ-นามสกุลต้องเป็นข้อความ' })
  @IsNotEmpty({ message: 'กรุณากรอกชื่อ-นามสกุล' })
  @MaxLength(255, { message: 'ชื่อ-นามสกุลต้องไม่เกิน 255 ตัวอักษร' })
  fullName: string;

  @IsOptional()
  @Transform(trimString)
  @IsString({ message: 'ชื่อแผนกต้องเป็นข้อความ' })
  @MaxLength(255, { message: 'ชื่อแผนกต้องไม่เกิน 255 ตัวอักษร' })
  department?: string;

  @IsOptional()
  @IsIn(['user', 'admin'], {
    message: 'สิทธิ์ผู้ใช้งานต้องเป็น user หรือ admin เท่านั้น',
  })
  role?: 'user' | 'admin';
}
