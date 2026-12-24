import { Module, OnModuleInit } from '@nestjs/common';
import { SeatingGateway } from '../../users/seating/seating.gateway.js';
import { UsersSeatingModule } from '../../users/seating/seating.module.js';
import { AdminSeatingController } from './seating.controller.js';
import { AdminSeatingService } from './seating.service.js';

@Module({
  imports: [UsersSeatingModule],
  controllers: [AdminSeatingController],
  providers: [AdminSeatingService],
})
export class AdminSeatingModule implements OnModuleInit {
  constructor(
    private readonly adminSeatingService: AdminSeatingService,
    private readonly seatingGateway: SeatingGateway,
  ) {}

  onModuleInit() {
    this.seatingGateway.registerAdminOverviewProvider(() =>
      this.adminSeatingService.getAdminOverview(),
    );
  }
}
