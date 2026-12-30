import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { RefreshTokenDto } from './dtos/refresh-token.dto';
import { IsPublic } from '../../../common/decorators/public.decorator';
import { CurrentUserId } from '../../../common/decorators/current-user-id.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // register
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @IsPublic()
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  // login
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @IsPublic()
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // refresh tokens
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @IsPublic()
  refreshTokens(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @IsPublic()
  async logout(@Body() refreshTokenDto: RefreshTokenDto): Promise<void> {
    await this.authService.logout(refreshTokenDto.refreshToken);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  getMe(@CurrentUserId() userId: string) {
    return this.authService.getMe(userId);
  }
}
