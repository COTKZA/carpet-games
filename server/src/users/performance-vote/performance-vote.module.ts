import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { PerformanceVoteController } from './performance-vote.controller.js';
import { PerformanceVoteGateway } from './performance-vote.gateway.js';
import { PerformanceVoteService } from './performance-vote.service.js';

@Module({
  imports: [AuthModule],
  controllers: [PerformanceVoteController],
  providers: [PerformanceVoteService, PerformanceVoteGateway],
  exports: [PerformanceVoteService, PerformanceVoteGateway],
})
export class PerformanceVoteModule {}
