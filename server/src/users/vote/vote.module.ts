import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { UsersVoteController } from './vote.controller.js';
import { VoteGateway } from './vote.gateway.js';
import { UsersVoteService } from './vote.service.js';

@Module({
  imports: [AuthModule],
  controllers: [UsersVoteController],
  providers: [UsersVoteService, VoteGateway],
  exports: [UsersVoteService, VoteGateway],
})
export class UsersVoteModule {}
