import { IsNotEmpty, IsString } from 'class-validator';

export class RoomActionDto {
  @IsString()
  @IsNotEmpty()
  code: string;
}
