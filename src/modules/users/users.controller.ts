import {
  Controller,
  Body,
  Patch,
  Param,
  ParseUUIDPipe,
  Get,
  HttpCode,
  HttpStatus,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UserResponseDto } from './dtos/user-response.dto';
import { Roles } from '../../common/decorators/role.decorator';
import { UserRole } from '../../common/enums/user-role.enum';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // update user
  @Roles(UserRole.ADMIN, UserRole.USER)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.updateUser(id, updateUserDto);
  }

  // soft delete user
  @Roles(UserRole.ADMIN, UserRole.USER)
  @Patch(':id/soft-delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  softDeleteUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.softDeleteUser(id);
  }

  // restore user
  @Roles(UserRole.ADMIN, UserRole.USER)
  @Patch(':id/restore')
  @HttpCode(HttpStatus.NO_CONTENT)
  restoreUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.restoreUser(id);
  }

  // lock user
  @Roles(UserRole.ADMIN)
  @Patch(':id/lock')
  @HttpCode(HttpStatus.NO_CONTENT)
  lockUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.lockUser(id);
  }

  // unlock user
  @Roles(UserRole.ADMIN)
  @Patch(':id/unlock')
  @HttpCode(HttpStatus.NO_CONTENT)
  unlockUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.unlockUser(id);
  }

  // delete user (dev only)
  @Roles(UserRole.ADMIN)
  @Delete(':id/hard-delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  hardDeleteUser(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.hardDeleteUser(id);
  }

  // get all users
  @Roles(UserRole.ADMIN)
  @Get()
  @HttpCode(HttpStatus.OK)
  getAllUsers(): Promise<UserResponseDto[]> {
    return this.usersService.getAllUsers();
  }

  // get user by id
  @Roles(UserRole.ADMIN, UserRole.USER)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  getUserById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    return this.usersService.getUserById(id);
  }
}
