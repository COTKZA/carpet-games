import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module.js';
import { PerformanceVoteModule } from './performance-vote/performance-vote.module.js';
import { UsersRoomsModule } from './rooms/rooms.module.js';
import { UsersSeatingModule } from './seating/seating.module.js';
import { UsersVoteModule } from './vote/vote.module.js';

@Module({
  imports: [
    UsersRoomsModule,
    GameModule,
    UsersVoteModule,
    PerformanceVoteModule,
    UsersSeatingModule,
  ],
})
export class UsersModule {}
