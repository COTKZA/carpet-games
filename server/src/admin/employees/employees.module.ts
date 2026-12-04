import { Module } from '@nestjs/common';
import { AdminEmployeesController } from './employees.controller.js';
import { AdminEmployeesService } from './employees.service.js';

@Module({
  controllers: [AdminEmployeesController],
  providers: [AdminEmployeesService],
})
export class AdminEmployeesModule {}
