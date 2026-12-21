import { vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateQuestionDto } from './dto/create-question.dto.js';
import type { QuizImageService } from './quiz-image.service.js';
import { AdminQuizzesService } from './quizzes.service.js';

function createQuestionRecord(imageUrl: string | null) {
  return {
    id: 101,
    question_text: 'คำถามทดสอบ',
    image_url: imageUrl,
    time_limit_sec: 20,
    base_points: 1000,
    order_no: 1,
    choices: [
      { id: 1, choice_index: 0, choice_text: 'A', is_correct: true },
      { id: 2, choice_index: 1, choice_text: 'B', is_correct: false },
      { id: 3, choice_index: 2, choice_text: 'C', is_correct: false },
      { id: 4, choice_index: 3, choice_text: 'D', is_correct: false },
    ],
  };
}

const sampleDto: CreateQuestionDto = {
  text: 'คำถามทดสอบ',
  choices: ['A', 'B', 'C', 'D'],
  correctIndex: 0,
  timeLimitSec: 20,
};

describe('AdminQuizzesService (question image handling)', () => {
  const createMocks = () => {
    const tx = {
      questions: {
        create: vi.fn(),
        update: vi.fn(),
        findUniqueOrThrow: vi.fn(),
      },
      question_choices: {
        upsert: vi.fn().mockResolvedValue({}),
      },
      quiz_sets: {
        update: vi.fn().mockResolvedValue({}),
      },
    };

    const prisma = {
      quiz_sets: {
        findFirst: vi.fn(),
        update: vi.fn(),
      },
      questions: {
        findFirst: vi.fn(),
        update: vi.fn(),
      },
      $transaction: vi.fn((arg: unknown) => {
        if (typeof arg === 'function') {
          return (arg as (client: typeof tx) => unknown)(tx);
        }
        return Promise.all(arg as Promise<unknown>[]);
      }),
    };

    const quizImageService = {
      saveAsWebp: vi.fn().mockResolvedValue('/api/uploads/quizzes/new.webp'),
      deleteImageByUrl: vi.fn().mockResolvedValue(undefined),
    };

    const service = new AdminQuizzesService(
      prisma as unknown as PrismaService,
      quizImageService as unknown as QuizImageService,
    );

    return { service, prisma, tx, quizImageService };
  };

  it('creates a question without an image (optional upload)', async () => {
    const { service, prisma, tx, quizImageService } = createMocks();
    prisma.quiz_sets.findFirst.mockResolvedValue({ id: 1 });
    prisma.questions.findFirst.mockResolvedValue(null);
    tx.questions.create.mockResolvedValue(createQuestionRecord(null));

    const result = await service.addQuestion(1, sampleDto);

    expect(quizImageService.saveAsWebp).not.toHaveBeenCalled();
    expect(tx.questions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ image_url: null }),
      }),
    );
    expect(result.data.imageUrl).toBeNull();
  });

  it('creates a question with an uploaded image converted to .webp', async () => {
    const { service, prisma, tx, quizImageService } = createMocks();
    prisma.quiz_sets.findFirst.mockResolvedValue({ id: 1 });
    prisma.questions.findFirst.mockResolvedValue(null);
    tx.questions.create.mockResolvedValue(
      createQuestionRecord('/api/uploads/quizzes/new.webp'),
    );

    const mockFile = {
      originalname: 'q.png',
      mimetype: 'image/png',
      size: 128,
      buffer: Buffer.from([1, 2, 3]),
    } as Express.Multer.File;

    const result = await service.addQuestion(1, sampleDto, mockFile);

    expect(quizImageService.saveAsWebp).toHaveBeenCalledWith(mockFile);
    expect(result.data.imageUrl).toBe('/api/uploads/quizzes/new.webp');
  });

  it('preserves existing image when editing a question without uploading or removing', async () => {
    const { service, prisma, tx, quizImageService } = createMocks();
    prisma.questions.findFirst.mockResolvedValue({
      id: 101,
      image_url: '/api/uploads/quizzes/existing.webp',
    });
    tx.questions.findUniqueOrThrow.mockResolvedValue(
      createQuestionRecord('/api/uploads/quizzes/existing.webp'),
    );

    const result = await service.updateQuestion(1, 101, sampleDto);

    expect(quizImageService.saveAsWebp).not.toHaveBeenCalled();
    expect(quizImageService.deleteImageByUrl).not.toHaveBeenCalled();
    const updateArg = tx.questions.update.mock.calls[0][0] as {
      data: Record<string, unknown>;
    };
    expect('image_url' in updateArg.data).toBe(false);
    expect(result.data.imageUrl).toBe('/api/uploads/quizzes/existing.webp');
  });

  it('replaces existing image and deletes old file on update', async () => {
    const { service, prisma, tx, quizImageService } = createMocks();
    prisma.questions.findFirst.mockResolvedValue({
      id: 101,
      image_url: '/api/uploads/quizzes/old.webp',
    });
    tx.questions.findUniqueOrThrow.mockResolvedValue(
      createQuestionRecord('/api/uploads/quizzes/new.webp'),
    );

    const mockFile = {
      originalname: 'replacement.jpg',
      mimetype: 'image/jpeg',
      size: 256,
      buffer: Buffer.from([4, 5, 6]),
    } as Express.Multer.File;

    const result = await service.updateQuestion(1, 101, sampleDto, mockFile);

    expect(quizImageService.saveAsWebp).toHaveBeenCalledWith(mockFile);
    expect(quizImageService.deleteImageByUrl).toHaveBeenCalledWith(
      '/api/uploads/quizzes/old.webp',
    );
    expect(result.data.imageUrl).toBe('/api/uploads/quizzes/new.webp');
  });

  it('removes existing image when removeImage is true', async () => {
    const { service, prisma, tx, quizImageService } = createMocks();
    prisma.questions.findFirst.mockResolvedValue({
      id: 101,
      image_url: '/api/uploads/quizzes/old.webp',
    });
    tx.questions.findUniqueOrThrow.mockResolvedValue(
      createQuestionRecord(null),
    );

    const removeImageDto: CreateQuestionDto = {
      text: sampleDto.text,
      choices: sampleDto.choices,
      correctIndex: sampleDto.correctIndex,
      timeLimitSec: sampleDto.timeLimitSec,
      removeImage: true,
    };

    const result = await service.updateQuestion(1, 101, removeImageDto);

    expect(tx.questions.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ image_url: null }),
      }),
    );
    expect(quizImageService.deleteImageByUrl).toHaveBeenCalledWith(
      '/api/uploads/quizzes/old.webp',
    );
    expect(result.data.imageUrl).toBeNull();
  });

  it('deletes newly saved file if DB update fails', async () => {
    const { service, prisma, tx, quizImageService } = createMocks();
    prisma.questions.findFirst.mockResolvedValue({
      id: 101,
      image_url: '/api/uploads/quizzes/old.webp',
    });
    tx.questions.update.mockRejectedValue(new Error('DB failure'));

    const mockFile = {
      originalname: 'replacement.jpg',
      mimetype: 'image/jpeg',
      size: 256,
      buffer: Buffer.from([4, 5, 6]),
    } as Express.Multer.File;

    await expect(
      service.updateQuestion(1, 101, sampleDto, mockFile),
    ).rejects.toThrow('DB failure');

    expect(quizImageService.deleteImageByUrl).toHaveBeenCalledWith(
      '/api/uploads/quizzes/new.webp',
    );
    expect(quizImageService.deleteImageByUrl).not.toHaveBeenCalledWith(
      '/api/uploads/quizzes/old.webp',
    );
  });
});
