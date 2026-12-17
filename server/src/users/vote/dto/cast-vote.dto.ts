import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CastVoteDto {
  @Type(() => Number)
  @IsInt({ message: 'รหัสผู้เข้าโหวตไม่ถูกต้อง' })
  @Min(1, { message: 'รหัสผู้เข้าโหวตไม่ถูกต้อง' })
  candidateId: number;
}
