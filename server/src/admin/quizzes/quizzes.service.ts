import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateQuestionDto } from './dto/create-question.dto.js';
import type { CreateQuizSetDto } from './dto/create-quiz-set.dto.js';
import { QuizImageService } from './quiz-image.service.js';

@Injectable()
export class AdminQuizzesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly quizImageService: QuizImageService,
  ) {}

  private formatQuestion(question: {
    id: number;
    question_text: string;
    image_url: string | null;
    time_limit_sec: number;
    base_points: number;
    order_no: number;
    choices: {
      id: number;
      choice_index: number;
      choice_text: string;
      is_correct: boolean;
    }[];
  }) {
    const sortedChoices = [...question.choices].sort(
      (a, b) => a.choice_index - b.choice_index,
    );
    const correctIdx = sortedChoices.findIndex((c) => c.is_correct);
    const choiceTexts = [
      sortedChoices[0]?.choice_text ?? '',
      sortedChoices[1]?.choice_text ?? '',
      sortedChoices[2]?.choice_text ?? '',
      sortedChoices[3]?.choice_text ?? '',
    ] as [string, string, string, string];

    return {
      id: question.id,
      text: question.question_text,
      imageUrl: question.image_url,
      choices: choiceTexts,
      correctIndex: (correctIdx >= 0 && correctIdx <= 3 ? correctIdx : 0) as
        | 0
        | 1
        | 2
        | 3,
      timeLimitSec: question.time_limit_sec,
      basePoints: question.base_points,
      orderNo: question.order_no,
    };
  }

  async findAll(search?: string) {
    const trimmedSearch = search?.trim();

    const quizSets = await this.prisma.quiz_sets.findMany({
      where: {
        deleted_at: null,
        ...(trimmedSearch
          ? {
              OR: [
                { title: { contains: trimmedSearch } },
                { category: { contains: trimmedSearch } },
                {
                  questions: {
                    some: {
                      deleted_at: null,
                      question_text: { contains: trimmedSearch },
                    },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        questions: {
          where: { deleted_at: null },
          orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
          include: {
            choices: {
              orderBy: { choice_index: 'asc' },
            },
          },
        },
        _count: {
          select: {
            rooms: {
              where: {
                status: { in: ['playing', 'finished'] },
              },
            },
          },
        },
      },
      orderBy: { updated_at: 'desc' },
    });

    const formatted = quizSets.map((quiz) => {
      const avgTimeSec =
        quiz.questions.length > 0
          ? Math.round(
              quiz.questions.reduce((sum, q) => sum + q.time_limit_sec, 0) /
                quiz.questions.length,
            )
          : quiz.default_time_sec;

      return {
        id: quiz.id,
        title: quiz.title,
        category: quiz.category,
        description: quiz.description,
        defaultTimeSec: quiz.default_time_sec,
        avgTimeSec,
        timesPlayed: quiz._count.rooms,
        updatedAt: quiz.updated_at.toISOString(),
        questions: quiz.questions.map((q) => this.formatQuestion(q)),
      };
    });

    return { data: formatted };
  }

  async createQuizSet(dto: CreateQuizSetDto, userId: number) {
    const created = await this.prisma.quiz_sets.create({
      data: {
        title: dto.title.trim(),
        category: dto.category.trim(),
        description: dto.description?.trim() || null,
        default_time_sec: dto.defaultTimeSec,
        created_by: userId,
      },
    });

    return {
      data: {
        id: created.id,
        title: created.title,
        category: created.category,
        description: created.description,
        defaultTimeSec: created.default_time_sec,
        avgTimeSec: created.default_time_sec,
        timesPlayed: 0,
        updatedAt: created.updated_at.toISOString(),
        questions: [],
      },
      message: 'สร้างชุดคำถามสำเร็จ',
    };
  }

  async updateQuizSet(id: number, dto: CreateQuizSetDto) {
    const existing = await this.prisma.quiz_sets.findFirst({
      where: { id, deleted_at: null },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบชุดคำถามที่ต้องการแก้ไข');
    }

    const updated = await this.prisma.quiz_sets.update({
      where: { id },
      data: {
        title: dto.title.trim(),
        category: dto.category.trim(),
        description: dto.description?.trim() || null,
        default_time_sec: dto.defaultTimeSec,
      },
      include: {
        questions: {
          where: { deleted_at: null },
          orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
          include: {
            choices: { orderBy: { choice_index: 'asc' } },
          },
        },
        _count: {
          select: {
            rooms: { where: { status: { in: ['playing', 'finished'] } } },
          },
        },
      },
    });

    const avgTimeSec =
      updated.questions.length > 0
        ? Math.round(
            updated.questions.reduce((sum, q) => sum + q.time_limit_sec, 0) /
              updated.questions.length,
          )
        : updated.default_time_sec;

    return {
      data: {
        id: updated.id,
        title: updated.title,
        category: updated.category,
        description: updated.description,
        defaultTimeSec: updated.default_time_sec,
        avgTimeSec,
        timesPlayed: updated._count.rooms,
        updatedAt: updated.updated_at.toISOString(),
        questions: updated.questions.map((q) => this.formatQuestion(q)),
      },
      message: 'แก้ไขชุดคำถามสำเร็จ',
    };
  }

  async deleteQuizSet(id: number) {
    const existing = await this.prisma.quiz_sets.findFirst({
      where: { id, deleted_at: null },
      select: {
        id: true,
        questions: {
          where: { deleted_at: null },
          select: { image_url: true },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบชุดคำถามนี้');
    }

    await this.prisma.quiz_sets.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    await Promise.all(
      existing.questions.map((q) =>
        this.quizImageService.deleteImageByUrl(q.image_url),
      ),
    );

    return {
      data: { id },
      message: 'ลบชุดคำถามสำเร็จ',
    };
  }

  async addQuestion(
    quizSetId: number,
    dto: CreateQuestionDto,
    file?: Express.Multer.File,
  ) {
    const quizSet = await this.prisma.quiz_sets.findFirst({
      where: { id: quizSetId, deleted_at: null },
      select: { id: true },
    });

    if (!quizSet) {
      throw new NotFoundException('ไม่พบชุดคำถามที่ต้องการเพิ่มคำถาม');
    }

    const lastQuestion = await this.prisma.questions.findFirst({
      where: { quiz_set_id: quizSetId, deleted_at: null },
      orderBy: { order_no: 'desc' },
      select: { order_no: true },
    });

    const nextOrder = (lastQuestion?.order_no ?? 0) + 1;

    let uploadedImageUrl: string | undefined;
    if (file) {
      uploadedImageUrl = await this.quizImageService.saveAsWebp(file);
    }

    const resolvedImageUrl = uploadedImageUrl ?? dto.imageUrl?.trim() ?? null;

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const question = await tx.questions.create({
          data: {
            quiz_set_id: quizSetId,
            question_text: dto.text.trim(),
            image_url: resolvedImageUrl || null,
            time_limit_sec: dto.timeLimitSec,
            base_points: dto.basePoints ?? 1000,
            order_no: nextOrder,
            choices: {
              create: dto.choices.map((choiceText, index) => ({
                choice_index: index,
                choice_text: choiceText.trim(),
                is_correct: index === dto.correctIndex,
              })),
            },
          },
          include: {
            choices: {
              orderBy: { choice_index: 'asc' },
            },
          },
        });

        await tx.quiz_sets.update({
          where: { id: quizSetId },
          data: { updated_at: new Date() },
        });

        return question;
      });

      return {
        data: this.formatQuestion(created),
        message: 'เพิ่มคำถามสำเร็จ',
      };
    } catch (error) {
      if (uploadedImageUrl) {
        await this.quizImageService.deleteImageByUrl(uploadedImageUrl);
      }
      throw error;
    }
  }

  async updateQuestion(
    quizSetId: number,
    questionId: number,
    dto: CreateQuestionDto,
    file?: Express.Multer.File,
  ) {
    const existing = await this.prisma.questions.findFirst({
      where: { id: questionId, quiz_set_id: quizSetId, deleted_at: null },
      select: { id: true, image_url: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบคำถามข้อนี้ในชุดคำถาม');
    }

    let uploadedImageUrl: string | undefined;
    let nextImageUrl: string | null | undefined;

    if (file) {
      uploadedImageUrl = await this.quizImageService.saveAsWebp(file);
      nextImageUrl = uploadedImageUrl;
    } else if (dto.removeImage === true) {
      nextImageUrl = null;
    } else if (dto.imageUrl !== undefined) {
      nextImageUrl = dto.imageUrl.trim() || null;
    }

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        await tx.questions.update({
          where: { id: questionId },
          data: {
            question_text: dto.text.trim(),
            ...(nextImageUrl !== undefined ? { image_url: nextImageUrl } : {}),
            time_limit_sec: dto.timeLimitSec,
            ...(dto.basePoints !== undefined
              ? { base_points: dto.basePoints }
              : {}),
          },
        });

        await Promise.all(
          dto.choices.map((choiceText, index) =>
            tx.question_choices.upsert({
              where: {
                question_id_choice_index: {
                  question_id: questionId,
                  choice_index: index,
                },
              },
              update: {
                choice_text: choiceText.trim(),
                is_correct: index === dto.correctIndex,
              },
              create: {
                question_id: questionId,
                choice_index: index,
                choice_text: choiceText.trim(),
                is_correct: index === dto.correctIndex,
              },
            }),
          ),
        );

        await tx.quiz_sets.update({
          where: { id: quizSetId },
          data: { updated_at: new Date() },
        });

        return tx.questions.findUniqueOrThrow({
          where: { id: questionId },
          include: {
            choices: {
              orderBy: { choice_index: 'asc' },
            },
          },
        });
      });

      if (
        nextImageUrl !== undefined &&
        existing.image_url &&
        existing.image_url !== nextImageUrl
      ) {
        await this.quizImageService.deleteImageByUrl(existing.image_url);
      }

      return {
        data: this.formatQuestion(updated),
        message: 'แก้ไขคำถามสำเร็จ',
      };
    } catch (error) {
      if (uploadedImageUrl) {
        await this.quizImageService.deleteImageByUrl(uploadedImageUrl);
      }
      throw error;
    }
  }

  async deleteQuestion(quizSetId: number, questionId: number) {
    const existing = await this.prisma.questions.findFirst({
      where: { id: questionId, quiz_set_id: quizSetId, deleted_at: null },
      select: { id: true, image_url: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบคำถามข้อนี้ในชุดคำถาม');
    }

    await this.prisma.$transaction([
      this.prisma.questions.update({
        where: { id: questionId },
        data: { deleted_at: new Date() },
      }),
      this.prisma.quiz_sets.update({
        where: { id: quizSetId },
        data: { updated_at: new Date() },
      }),
    ]);

    await this.quizImageService.deleteImageByUrl(existing.image_url);

    return {
      data: { id: questionId },
      message: 'ลบคำถามสำเร็จ',
    };
  }
}
