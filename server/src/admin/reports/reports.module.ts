import { Module } from '@nestjs/common';
import { AdminReportsController } from './reports.controller.js';
import { AdminReportsService } from './reports.service.js';

@Module({
  controllers: [AdminReportsController],
  providers: [AdminReportsService],
})
export class AdminReportsModule {}
