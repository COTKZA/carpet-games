import { IsInt, Min } from 'class-validator';

export class SubmitPerformanceVoteDto {
  @IsInt({ message: 'กรุณาเลือกทีมในหัวข้อสวยงาม' })
  @Min(1, { message: 'กรุณาเลือกทีมในหัวข้อสวยงาม' })
  beautyTeamId: number;

  @IsInt({ message: 'กรุณาเลือกทีมในหัวข้อสร้างสรรค์' })
  @Min(1, { message: 'กรุณาเลือกทีมในหัวข้อสร้างสรรค์' })
  creativeTeamId: number;
}
