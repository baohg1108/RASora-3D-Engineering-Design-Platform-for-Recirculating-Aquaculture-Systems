import { Injectable } from '@nestjs/common';
import { SALT_ROUNDS } from '../../../common/utils/salt-round.util';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordService {
  // hash password
  async hashPassword(password: string): Promise<string> {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return hashedPassword;
  }
  // compare password
  async comparePassword(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }
}
