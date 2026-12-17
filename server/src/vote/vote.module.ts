import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { VoteGateway } from './vote.gateway.js';
import { VoteImageService } from './vote-image.service.js';
import { VoteService } from './vote.service.js';

@Module({
  imports: [AuthModule],
  providers: [VoteImageService, VoteService, VoteGateway],
  exports: [VoteImageService, VoteService, VoteGateway],
})
export class VoteModule {}
