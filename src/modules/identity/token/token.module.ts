import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../users/entities/user.entity';
import { UserSession } from '../auth/entities/user-ssession.entity';
import { PasswordModule } from '../password/password.module';
import { TokenService } from './token.service';

@Module({
  imports: [
    ConfigModule,
    JwtModule.register({}),
    TypeOrmModule.forFeature([User, UserSession]),
    PasswordModule,
  ],
  providers: [TokenService],
  exports: [TokenService],
})
export class TokenModule {}
