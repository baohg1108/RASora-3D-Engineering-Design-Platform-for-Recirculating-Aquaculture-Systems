import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { StringValue } from 'ms';
import { IsNull, Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { UserSession } from '../auth/entities/user-ssession.entity';
import { PasswordService } from '../password/password.service';
import { AuthTokens } from './interfaces/auth-tokens.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';

type VerifiedJwtPayload = JwtPayload & { exp: number };

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly passwordService: PasswordService,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(UserSession)
    private readonly userSessionRepository: Repository<UserSession>,
  ) {}

  // generate access token
  async generateAccessToken(userId: string, email: string, role: string) {
    const payload: JwtPayload = { sub: userId, email, role };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_TOKEN_SECRET'),
      expiresIn: this.configService.getOrThrow<StringValue>(
        'JWT_ACCESS_TOKEN_EXPIRATION_TIME',
      ),
    });
    return accessToken;
  }

  // generate refresh token
  async generateRefreshToken(userId: string, email: string, role: string) {
    const payload: JwtPayload = { sub: userId, email, role };
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn: this.configService.getOrThrow<StringValue>(
        'JWT_REFRESH_TOKEN_EXPIRATION_TIME',
      ),
    });
    return refreshToken;
  }

  // create a stored refresh-token session, or rotate the matching session
  async updateRefreshToken(
    userId: string,
    refreshToken: string,
    sessionId?: string,
  ): Promise<void> {
    const payload = await this.verifyRefreshToken(refreshToken);
    if (payload.sub !== userId) {
      throw new UnauthorizedException('Access Denied');
    }

    const refreshTokenHash =
      await this.passwordService.hashPassword(refreshToken);
    const session = sessionId
      ? await this.userSessionRepository.findOne({
          where: { id: sessionId, userId, revokedAt: IsNull() },
        })
      : null;

    if (sessionId && !session) {
      throw new UnauthorizedException('Access Denied');
    }

    const savedSession = this.userSessionRepository.create({
      ...(session ?? {}),
      userId,
      refreshTokenHash,
      expiresAt: new Date(payload.exp * 1000),
      revokedAt: null,
    });
    await this.userSessionRepository.save(savedSession);
  }

  // refresh token
  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    const payload = await this.verifyRefreshToken(refreshToken);
    const existingUser = await this.userRepository.findOne({
      where: { id: payload.sub },
      withDeleted: true,
    });

    if (!existingUser || !existingUser.isActive || existingUser.deletedAt) {
      throw new UnauthorizedException('Access Denied');
    }

    const sessions = await this.userSessionRepository.find({
      where: { userId: existingUser.id, revokedAt: IsNull() },
    });

    let matchingSession: UserSession | undefined;
    for (const session of sessions) {
      if (session.expiresAt <= new Date()) {
        continue;
      }

      if (
        await this.passwordService.comparePassword(
          refreshToken,
          session.refreshTokenHash,
        )
      ) {
        matchingSession = session;
        break;
      }
    }

    if (!matchingSession) {
      throw new UnauthorizedException('Access Denied');
    }

    const accessToken = await this.generateAccessToken(
      existingUser.id,
      existingUser.email,
      existingUser.role,
    );
    const newRefreshToken = await this.generateRefreshToken(
      existingUser.id,
      existingUser.email,
      existingUser.role,
    );

    await this.updateRefreshToken(
      existingUser.id,
      newRefreshToken,
      matchingSession.id,
    );

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken: string): Promise<void> {
    const payload = await this.verifyRefreshToken(refreshToken);
    const sessions = await this.userSessionRepository.find({
      where: { userId: payload.sub, revokedAt: IsNull() },
    });

    for (const session of sessions) {
      if (
        session.expiresAt > new Date() &&
        (await this.passwordService.comparePassword(
          refreshToken,
          session.refreshTokenHash,
        ))
      ) {
        session.revokedAt = new Date();
        await this.userSessionRepository.save(session);
        return;
      }
    }
  }

  private async verifyRefreshToken(
    refreshToken: string,
  ): Promise<VerifiedJwtPayload> {
    return this.verifyToken(refreshToken, 'JWT_REFRESH_TOKEN_SECRET');
  }

  private async verifyToken(
    token: string,
    secretKey: 'JWT_ACCESS_TOKEN_SECRET' | 'JWT_REFRESH_TOKEN_SECRET',
  ): Promise<VerifiedJwtPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<VerifiedJwtPayload>(
        token,
        { secret: this.configService.getOrThrow<string>(secretKey) },
      );

      if (!payload.sub || !payload.exp) {
        throw new UnauthorizedException('Access Denied');
      }

      return payload;
    } catch (error) {
      if (
        error instanceof Error &&
        ['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(
          error.name,
        )
      ) {
        throw new UnauthorizedException('Access Denied');
      }

      throw error;
    }
  }
}
