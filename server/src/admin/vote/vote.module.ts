import { Module } from '@nestjs/common';
import { VoteModule } from '../../vote/vote.module.js';
import { AdminVoteController } from './vote.controller.js';

@Module({
  imports: [VoteModule],
  controllers: [AdminVoteController],
})
export class AdminVoteModule {}
