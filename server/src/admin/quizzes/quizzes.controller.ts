import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { CreateQuestionDto } from './dto/create-question.dto.js';
import { CreateQuizSetDto } from './dto/create-quiz-set.dto.js';
import {
  QUIZ_IMAGE_MULTER_OPTIONS,
  QuizUploadExceptionFilter,
} from './quiz-image.service.js';
import { AdminQuizzesService } from './quizzes.service.js';

@Controller('admin/quizzes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminQuizzesController {
  constructor(private readonly quizzesService: AdminQuizzesService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.quizzesService.findAll(search);
  }

  @Post()
  createQuizSet(
    @Body() dto: CreateQuizSetDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.quizzesService.createQuizSet(dto, req.user.id);
  }

  @Patch(':id')
  updateQuizSet(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateQuizSetDto,
  ) {
    return this.quizzesService.updateQuizSet(id, dto);
  }

  @Delete(':id')
  deleteQuizSet(@Param('id', ParseIntPipe) id: number) {
    return this.quizzesService.deleteQuizSet(id);
  }

  @Post(':id/questions')
  @UseFilters(QuizUploadExceptionFilter)
  @UseInterceptors(FileInterceptor('image', QUIZ_IMAGE_MULTER_OPTIONS))
  addQuestion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateQuestionDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.quizzesService.addQuestion(id, dto, file);
  }

  @Patch(':id/questions/:questionId')
  @UseFilters(QuizUploadExceptionFilter)
  @UseInterceptors(FileInterceptor('image', QUIZ_IMAGE_MULTER_OPTIONS))
  updateQuestion(
    @Param('id', ParseIntPipe) id: number,
    @Param('questionId', ParseIntPipe) questionId: number,
    @Body() dto: CreateQuestionDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.quizzesService.updateQuestion(id, questionId, dto, file);
  }

  @Delete(':id/questions/:questionId')
  deleteQuestion(
    @Param('id', ParseIntPipe) id: number,
    @Param('questionId', ParseIntPipe) questionId: number,
  ) {
    return this.quizzesService.deleteQuestion(id, questionId);
  }
}
