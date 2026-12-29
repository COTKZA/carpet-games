import { IsBoolean } from 'class-validator';

export class UpdatePerformanceVoteSettingsDto {
  @IsBoolean()
  isOpen: boolean;
}
