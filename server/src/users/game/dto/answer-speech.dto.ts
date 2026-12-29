import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class AnswerSpeechDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  questionId: number;

  @IsIn(['started', 'ended'])
  status: 'started' | 'ended';
}
