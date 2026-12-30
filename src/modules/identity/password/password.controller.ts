import { Controller } from '@nestjs/common';
import { PasswordService } from './password.service';

@Controller('password')
export class PasswordController {
  constructor(private readonly passwordService: PasswordService) {}

  // hash password
  hashPassword(password: string): Promise<string> {
    return this.passwordService.hashPassword(password);
  }

  // compare password
  comparePassword(password: string, hash: string): Promise<boolean> {
    return this.passwordService.comparePassword(password, hash);
  }
}
