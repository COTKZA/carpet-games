import { Module } from '@nestjs/common';
import { AdminEmployeesModule } from './employees/employees.module.js';
import { AdminLuckyDrawModule } from './lucky-draw/lucky-draw.module.js';
import { AdminPerformanceVoteModule } from './performance-vote/performance-vote.module.js';
import { AdminQuizzesModule } from './quizzes/quizzes.module.js';
import { AdminReportsModule } from './reports/reports.module.js';
import { AdminRoomsModule } from './rooms/rooms.module.js';
import { AdminSeatingModule } from './seating/seating.module.js';
import { AdminVoteModule } from './vote/vote.module.js';

@Module({
  imports: [
    AdminRoomsModule,
    AdminQuizzesModule,
    AdminEmployeesModule,
    AdminReportsModule,
    AdminLuckyDrawModule,
    AdminVoteModule,
    AdminPerformanceVoteModule,
    AdminSeatingModule,
  ],
})
export class AdminModule {}
