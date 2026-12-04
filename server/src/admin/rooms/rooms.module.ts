import { Module } from '@nestjs/common';
import { GameModule } from '../../users/game/game.module.js';
import { AdminRoomsController } from './rooms.controller.js';
import { AdminRoomsService } from './rooms.service.js';

@Module({
  imports: [GameModule],
  controllers: [AdminRoomsController],
  providers: [AdminRoomsService],
})
export class AdminRoomsModule {}
