import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login-auth.dto.js';
import type { CookieOptions, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';

const ACCESS_TOKEN_COOKIE = 'access_token';
const ONE_DAY_MS = 1000 * 60 * 60 * 24;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private getCookieOptions(): CookieOptions {
    const secureEnv = process.env.COOKIE_SECURE?.trim().toLowerCase();
    const isSecure =
      secureEnv === 'true'
        ? true
        : secureEnv === 'false'
          ? false
          : process.env.FRONTEND_URL
            ? process.env.FRONTEND_URL.trim()
                .toLowerCase()
                .startsWith('https://')
            : process.env.NODE_ENV === 'production';

    return {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      path: '/',
    };
  }

  async login(loginDto: LoginDto, res: Response) {
    const employee_id = loginDto.employee_id;

    const user = await this.prisma.users.findUnique({
      where: { employee_id: employee_id },
      select: {
        id: true,
        employee_id: true,
        name: true,
        role: true,
        departments: { select: { name: true } },
      },
    });

    if (!user) {
      throw new UnauthorizedException('ไม่พบรหัสพนักงานนี้ในระบบ');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      employee_id: user.employee_id,
      role: user.role,
    });

    res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
      ...this.getCookieOptions(),
      maxAge: ONE_DAY_MS,
    });

    return {
      data: {
        id: user.id,
        employee_id: user.employee_id,
        name: user.name,
        department: user.departments?.name ?? null,
        role: user.role,
      },
    };
  }

  logout(res: Response) {
    res.clearCookie(ACCESS_TOKEN_COOKIE, this.getCookieOptions());
    return { message: 'ออกจากระบบสำเร็จ' };
  }
}
