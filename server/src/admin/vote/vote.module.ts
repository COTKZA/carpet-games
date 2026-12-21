import { Module, OnModuleInit } from '@nestjs/common';
import { VoteGateway } from '../../users/vote/vote.gateway.js';
import { UsersVoteModule } from '../../users/vote/vote.module.js';
import { VoteImageService } from './vote-image.service.js';
import { AdminVoteController } from './vote.controller.js';
import { AdminVoteService } from './vote.service.js';

@Module({
  imports: [UsersVoteModule],
  controllers: [AdminVoteController],
  providers: [VoteImageService, AdminVoteService],
})
export class AdminVoteModule implements OnModuleInit {
  constructor(
    private readonly adminVoteService: AdminVoteService,
    private readonly voteGateway: VoteGateway,
  ) {}

  onModuleInit() {
    this.voteGateway.registerAdminResultsProvider(() =>
      this.adminVoteService.getAdminResults(),
    );
  }
}
