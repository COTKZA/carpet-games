import { IsBoolean } from 'class-validator';

export class AdminCheckInDto {
  @IsBoolean({ message: 'สถานะเช็คอินต้องเป็นค่า true หรือ false' })
  checkedIn: boolean;
}
