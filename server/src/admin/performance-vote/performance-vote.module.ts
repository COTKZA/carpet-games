import { Module, OnModuleInit } from '@nestjs/common';
import { PerformanceVoteGateway } from '../../users/performance-vote/performance-vote.gateway.js';
import { PerformanceVoteModule } from '../../users/performance-vote/performance-vote.module.js';
import { PerformanceTeamImageService } from './performance-team-image.service.js';
import { AdminPerformanceVoteController } from './performance-vote.controller.js';
import { AdminPerformanceVoteService } from './performance-vote.service.js';

@Module({
  imports: [PerformanceVoteModule],
  controllers: [AdminPerformanceVoteController],
  providers: [PerformanceTeamImageService, AdminPerformanceVoteService],
})
export class AdminPerformanceVoteModule implements OnModuleInit {
  constructor(
    private readonly performanceVoteService: AdminPerformanceVoteService,
    private readonly performanceVoteGateway: PerformanceVoteGateway,
  ) {}

  onModuleInit() {
    this.performanceVoteGateway.registerResultsProvider(() =>
      this.performanceVoteService.getResults(),
    );
  }
}
