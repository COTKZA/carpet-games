import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const DEFAULT_DB_POOL_LIMIT = 35;

function buildDatabaseUrlWithPoolLimit(
  rawUrl: string | undefined,
  envPoolLimit: string | undefined,
): string {
  if (!rawUrl) {
    return '';
  }

  try {
    const url = new URL(rawUrl);
    if (!url.searchParams.has('connectionLimit')) {
      const parsed = Number.parseInt(envPoolLimit ?? '', 10);
      const poolLimit =
        Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DB_POOL_LIMIT;
      url.searchParams.set('connectionLimit', String(poolLimit));
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const connectionUrl = buildDatabaseUrlWithPoolLimit(
      process.env.DATABASE_URL,
      process.env.DB_POOL_LIMIT,
    );
    const adapter = new PrismaMariaDb(connectionUrl);
    super({ adapter });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      await this.$queryRaw`SELECT 1`;
      console.log('Prisma connected to MySql');
    } catch (error) {
      console.log('Prisma connection error:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    console.log('Prisma disconnected from MySQL');
  }
}
