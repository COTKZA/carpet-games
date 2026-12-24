import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class AssignSeatDto {
  @IsOptional()
  @IsInt({ message: 'รหัสผู้ใช้งานต้องเป็นจำนวนเต็ม' })
  @Min(1)
  userId: number | null;

  @IsOptional()
  @IsBoolean()
  forceMove?: boolean;
}
