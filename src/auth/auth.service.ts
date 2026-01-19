/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ROLE, SignupDto } from './dto/signup.dto.js';
import * as argon from 'argon2';
import { SignInDto } from './dto/signin.dto.js';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { refreshTokenDto } from './dto/refresh.dto.js';
@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}
  async signUp<T extends ROLE>(dto: SignupDto, role: T) {
    try {
      dto.password = await argon.hash(dto.password);
      if (role == ROLE.ADMIN) {
        return await this.prismaService.user.create({
          data: { role: ROLE.ADMIN, ...dto },
          omit: { password: true },
        });
      } else if (role == ROLE.USER) {
        return await this.prismaService.user.create({
          data: { role: ROLE.USER, ...dto },
          omit: { password: true },
        });
      } else {
        return await this.prismaService.user.create({
          data: { role: ROLE.VENDOR, is_suspend: true, ...dto },
          omit: { password: true },
        });
      }
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        throw new ForbiddenException('Credentials Created!');
      }
      throw error;
    }
  }
  async signIn<T extends ROLE>(dto: SignInDto, role: T) {
    try {
      const user = await this.prismaService.user.findUnique({
        where: { email: dto.email },
      });
      if (!user) {
        throw new ForbiddenException('Email Incorrect!');
      }
      const pwMatches = await argon.verify(user.password, dto.password);
      if (!pwMatches) {
        throw new ForbiddenException('Password Incorrect!');
      }
      if (
        (role == ROLE.ADMIN && user.role == 'ADMIN') ||
        (role == ROLE.USER && user.role == 'USER') ||
        (role == ROLE.VENDOR && user.role == 'VENDOR')
      ) {
        return {
          access_token: await this.signToken(user.user_id, user.email),
          refresh_token: await this.signRefreshToken(user.user_id, user.email),
        };
      } else {
        throw new ForbiddenException('Not Allowed To Login In This Role!');
      }
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          //duplicate data error
          throw new ForbiddenException('Credentials Created!');
        }
      }
      throw error;
    }
  }
  async signUserRefreshToken(refresh_token: refreshTokenDto) {
    const myRefreshToken = refresh_token.refresh_token;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const myDecodedRefreshToken = await this.jwt.decode(myRefreshToken);
    return {
      access_token: await this.signToken(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        myDecodedRefreshToken.sub,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        myDecodedRefreshToken.email,
      ),
      refresh_token: await this.signRefreshToken(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        myDecodedRefreshToken.sub,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        myDecodedRefreshToken.Email,
      ),
    };
  }
  private async signToken(id: number, email: string): Promise<string> {
    const payload = {
      sub: id,
      email,
    };
    const secret: string = this.config.get('JWT_SECRET')!;
    const token = await this.jwt.signAsync(payload, {
      expiresIn: '1h',
      secret: secret,
    });
    return token;
  }
  private async signRefreshToken(id: number, email: string): Promise<string> {
    const payload = {
      sub: id,
      email,
    };
    const secret: string = this.config.get('REFRESH_SECRET')!;
    const token = await this.jwt.signAsync(payload, {
      expiresIn: '5h',
      secret,
    });
    return token;
  }
}
