import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

const TEAM_NO_MESSAGE = 'หมายเลขทีมต้องเป็นจำนวนเต็ม 1 ถึง 9999';

export class CreatePerformanceTeamDto {
  @Type(() => Number)
  @IsInt({ message: TEAM_NO_MESSAGE })
  @Min(1, { message: TEAM_NO_MESSAGE })
  @Max(9999, { message: TEAM_NO_MESSAGE })
  teamNo: number;
}
