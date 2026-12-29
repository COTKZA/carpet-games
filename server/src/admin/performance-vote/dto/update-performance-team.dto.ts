import { PartialType } from '@nestjs/mapped-types';
import { CreatePerformanceTeamDto } from './create-performance-team.dto.js';

export class UpdatePerformanceTeamDto extends PartialType(
  CreatePerformanceTeamDto,
) {}
