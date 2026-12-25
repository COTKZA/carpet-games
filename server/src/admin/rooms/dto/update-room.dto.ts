import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateRoomDto } from './create-room.dto.js';

// สถานะห้องเปลี่ยนผ่าน PATCH :id/status เท่านั้น
export class UpdateRoomDto extends PartialType(
  OmitType(CreateRoomDto, ['status'] as const),
) {}
