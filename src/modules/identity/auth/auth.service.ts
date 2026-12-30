import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RegisterDto } from './dtos/register.dto';
import { UserResponseDto } from '../../users/dtos/user-response.dto';
import { PasswordService } from '../password/password.service';
import { normalizeEmail } from '../../../common/utils/nomalize-email.util';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly passwordService: PasswordService,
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
}
