import { Module } from '@nestjs/common';
import { VoteModule } from '../../vote/vote.module.js';
import { UsersVoteController } from './vote.controller.js';

@Module({
  imports: [VoteModule],
  controllers: [UsersVoteController],
})
export class UsersVoteModule {}
