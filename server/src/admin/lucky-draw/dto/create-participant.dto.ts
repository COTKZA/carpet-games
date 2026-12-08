import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateParticipantDto {
  @IsOptional()
  @IsString()
  @MaxLength(10, { message: 'รหัสพนักงานต้องไม่เกิน 10 ตัวอักษร' })
  employeeId?: string;

  @IsString()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อ-นามสกุล' })
  @MaxLength(255, { message: 'ชื่อ-นามสกุลต้องไม่เกิน 255 ตัวอักษร' })
  fullName: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'ชื่อแผนกต้องไม่เกิน 255 ตัวอักษร' })
  department?: string;
}
