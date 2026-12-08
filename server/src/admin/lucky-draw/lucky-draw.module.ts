import { Module } from '@nestjs/common';
import { GameModule } from '../../users/game/game.module.js';
import { AdminLuckyDrawController } from './lucky-draw.controller.js';
import { AdminLuckyDrawService } from './lucky-draw.service.js';

@Module({
  imports: [GameModule],
  controllers: [AdminLuckyDrawController],
  providers: [AdminLuckyDrawService],
})
export class AdminLuckyDrawModule {}
