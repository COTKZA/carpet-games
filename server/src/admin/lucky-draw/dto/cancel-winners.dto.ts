import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, Min } from 'class-validator';

export class CancelWinnersDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'กรุณาระบุรายการที่ต้องการยกเลิกอย่างน้อย 1 รายการ' })
  @ArrayMaxSize(100)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  drawIds: number[];
}
