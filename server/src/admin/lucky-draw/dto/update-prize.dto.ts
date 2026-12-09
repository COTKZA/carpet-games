import { PartialType } from '@nestjs/mapped-types';
import { CreatePrizeDto } from './create-prize.dto.js';

export class UpdatePrizeDto extends PartialType(CreatePrizeDto) {}
