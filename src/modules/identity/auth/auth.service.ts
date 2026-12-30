import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RegisterDto } from './dtos/register.dto';
import { UserResponseDto } from '../../users/dtos/user-response.dto';
import { PasswordService } from '../password/password.service';
import { normalizeEmail } from '../../../common/utils/nomalize-email.util';
import { plainToInstance } from 'class-transformer';
import { LoginDto } from './dtos/login.dto';
import { TokenService } from '../token/token.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
  ) {}

  // register
  async register(registerDto: RegisterDto): Promise<UserResponseDto> {
    const normalizedEmail = normalizeEmail(registerDto.email);
    const existingUser = await this.userRepository.findOne({
      where: { email: normalizedEmail },
      withDeleted: true,
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await this.passwordService.hashPassword(
      registerDto.password,
    );
    const newUser = this.userRepository.create({
      email: normalizedEmail,
      passwordHash,
      fullName: registerDto.fullName,
    });

    try {
      const savedUser = await this.userRepository.save(newUser);

      return plainToInstance(UserResponseDto, savedUser, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      const driverError =
        error instanceof QueryFailedError
          ? (error.driverError as { code?: string })
          : undefined;

      if (driverError?.code === '23505') {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  // login
  async login(loginDto: LoginDto) {
    const existingUser = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: loginDto.email })
      .getOne();

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    if (!existingUser.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.passwordService.comparePassword(
      loginDto.password,
      existingUser.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.tokenService.generateAccessToken(
      existingUser.id,
      existingUser.email,
      existingUser.role,
    );

    const refreshToken = await this.tokenService.generateRefreshToken(
      existingUser.id,
      existingUser.email,
      existingUser.role,
    );
    await this.tokenService.updateRefreshToken(existingUser.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: plainToInstance(UserResponseDto, existingUser, {
        excludeExtraneousValues: true,
      }),
    };
  }

  // refresh tokens
  refreshTokens(refreshToken: string) {
    return this.tokenService.refreshTokens(refreshToken);
  }

  async getMe(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Access Denied');
    }

    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  // logout
  logout(refreshToken: string): Promise<void> {
    return this.tokenService.logout(refreshToken);
  }
}
