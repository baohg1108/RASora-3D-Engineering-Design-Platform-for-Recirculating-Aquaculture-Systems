import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { plainToInstance } from 'class-transformer';
import { UserResponseDto } from './dtos/user-response.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  // create user
  createUser(createUserDto: CreateUserDto) {
    const user = this.userRepository.create(createUserDto);
    return this.userRepository.save(user);
  }

  // update user
  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    // 1. check if user don't send data to update, if yes throw error
    if (Object.keys(updateUserDto).length === 0) {
      throw new BadRequestException('No data provided for update');
    }

    // preload = find + update
    // 2. update user
    const updatedUser = await this.userRepository.preload({
      id,
      ...updateUserDto,
    });

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    // 3. save updated user
    try {
      const savedUser = await this.userRepository.save(updatedUser);
      return plainToInstance(UserResponseDto, savedUser, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  // soft delete user
  async softDeleteUser(id: string): Promise<void> {
    const existingUser = await this.userRepository.findOne({ where: { id } });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    existingUser.deletedAt = new Date();
    await this.userRepository.save(existingUser);
  }

  // restore user
  async restoreUser(id: string): Promise<void> {
    const existingUser = await this.userRepository.findOne({
      where: { id },
      withDeleted: true,
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    existingUser.deletedAt = null;
    await this.userRepository.save(existingUser);
  }

  // lock user
  async lockUser(id: string): Promise<void> {
    const existingUser = await this.userRepository.findOne({ where: { id } });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    existingUser.isActive = false;
    await this.userRepository.save(existingUser);
  }

  // unlock user
  async unlockUser(id: string): Promise<void> {
    const existingUser = await this.userRepository.findOne({ where: { id } });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    existingUser.isActive = true;
    await this.userRepository.save(existingUser);
  }

  // get all users
  async getAllUsers(): Promise<UserResponseDto[]> {
    const existingUsers = await this.userRepository.find({
      withDeleted: true,
    });

    return existingUsers.map((user) => {
      return plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: true,
      });
    });
  }

  // get user by id
  async getUserById(id: string): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findOne({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    return plainToInstance(UserResponseDto, existingUser, {
      excludeExtraneousValues: true,
    });
  }
}
