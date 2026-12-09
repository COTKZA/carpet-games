import { PartialType } from '@nestjs/mapped-types';
import { CreateParticipantDto } from './create-participant.dto.js';

export class UpdateParticipantDto extends PartialType(CreateParticipantDto) {}
