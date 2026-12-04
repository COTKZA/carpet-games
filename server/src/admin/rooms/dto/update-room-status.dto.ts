import { IsIn } from 'class-validator';

export class UpdateRoomStatusDto {
  @IsIn(['upcoming', 'open', 'playing', 'finished'])
  status: 'upcoming' | 'open' | 'playing' | 'finished';
}
