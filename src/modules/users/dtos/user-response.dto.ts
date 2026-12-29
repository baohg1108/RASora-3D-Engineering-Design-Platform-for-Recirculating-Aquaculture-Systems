import { Exclude, Expose } from 'class-transformer';
import { UserRole } from '../../../common/enums/user-role.enum';

@Exclude()
export class UserResponseDto {
  @Expose()
  id!: string;

  @Expose()
  email!: string;

  @Expose()
  fullName!: string;

  @Expose()
  phone!: string | null;

  @Expose()
  avatarUrl!: string | null;

  @Expose()
  role!: UserRole;

  @Expose()
  emailVerifiedAt?: Date | null;

  @Expose()
  isActive!: boolean;

  @Expose()
  lastLoginAt?: Date | null;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;

  @Expose()
  deletedAt?: Date | null;
}
