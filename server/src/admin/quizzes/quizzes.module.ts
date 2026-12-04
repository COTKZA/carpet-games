import { Module } from '@nestjs/common';
import { AdminQuizzesController } from './quizzes.controller.js';
import { AdminQuizzesService } from './quizzes.service.js';

@Module({
  controllers: [AdminQuizzesController],
  providers: [AdminQuizzesService],
})
export class AdminQuizzesModule {}
