import { Module } from '@nestjs/common';
import { QuizImageService } from './quiz-image.service.js';
import { AdminQuizzesController } from './quizzes.controller.js';
import { AdminQuizzesService } from './quizzes.service.js';

@Module({
  controllers: [AdminQuizzesController],
  providers: [AdminQuizzesService, QuizImageService],
})
export class AdminQuizzesModule {}
