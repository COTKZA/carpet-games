import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { UsersSeatingController } from './seating.controller.js';
import { SeatingGateway } from './seating.gateway.js';
import { UsersSeatingService } from './seating.service.js';

@Module({
  imports: [AuthModule],
  controllers: [UsersSeatingController],
  providers: [UsersSeatingService, SeatingGateway],
  exports: [UsersSeatingService, SeatingGateway],
})
export class UsersSeatingModule {}
