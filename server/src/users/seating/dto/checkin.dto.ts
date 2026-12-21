import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CheckInDto {
  @IsString()
  @IsNotEmpty({ message: 'กรุณาระบุชื่อโต๊ะ' })
  @MaxLength(20)
  tableCode: string;

  @IsString()
  @IsNotEmpty({ message: 'ไม่พบโทเค็นจาก QR Code กรุณาสแกน QR Code ที่โต๊ะอีกครั้ง' })
  @MaxLength(64)
  token: string;
}
