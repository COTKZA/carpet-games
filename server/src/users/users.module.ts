import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module.js';
import { UsersRoomsModule } from './rooms/rooms.module.js';
import { UsersVoteModule } from './vote/vote.module.js';

@Module({
  imports: [UsersRoomsModule, GameModule, UsersVoteModule],
})
export class UsersModule {}
