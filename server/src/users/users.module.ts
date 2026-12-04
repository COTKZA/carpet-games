import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module.js';
import { UsersRoomsModule } from './rooms/rooms.module.js';

@Module({
  imports: [UsersRoomsModule, GameModule],
})
export class UsersModule {}
