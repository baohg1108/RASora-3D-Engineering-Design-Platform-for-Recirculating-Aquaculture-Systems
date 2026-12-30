import { Module } from '@nestjs/common';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { PasswordModule } from './password/password.module';

@Module({
  controllers: [IdentityController],
  providers: [IdentityService],
  imports: [PasswordModule],
})
export class IdentityModule {}
