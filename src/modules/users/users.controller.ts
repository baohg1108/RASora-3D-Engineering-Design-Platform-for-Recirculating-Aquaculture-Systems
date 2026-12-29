import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  ParseUUIDPipe,
  Get,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserResponseDto } from './dtos/user-response.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // create user
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createUser(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.createUser(createUserDto);
  }

  // update user
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.updateUser(id, updateUserDto);
  }

  // soft delete user
  @Patch(':id/soft-delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  softDeleteUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.softDeleteUser(id);
  }

  // restore user
  @Patch(':id/restore')
  @HttpCode(HttpStatus.NO_CONTENT)
  restoreUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.restoreUser(id);
  }

  // lock user
  @Patch(':id/lock')
  @HttpCode(HttpStatus.NO_CONTENT)
  lockUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.lockUser(id);
  }

  // unlock user
  @Patch(':id/unlock')
  @HttpCode(HttpStatus.NO_CONTENT)
  unlockUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.unlockUser(id);
  }

  // get all
  @Get()
  @HttpCode(HttpStatus.OK)
  getAllUsers(): Promise<UserResponseDto[]> {
    return this.usersService.getAllUsers();
  }

  // get user by id
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  getUserById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    return this.usersService.getUserById(id);
  }
}
