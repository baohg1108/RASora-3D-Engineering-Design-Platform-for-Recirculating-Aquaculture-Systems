import {
  IsString,
  IsEmail,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail({}, { message: 'Invalid email address' })
  @MaxLength(255, { message: 'Email must be at most 255 characters long' })
  email?: string;

  @IsOptional()
  @IsNotEmpty({ message: 'Full name is required' })
  @IsString({ message: 'Full name must be a string' })
  @MinLength(2, { message: 'Full name must be at least 2 characters long' })
  @MaxLength(50, { message: 'Full name must be at most 50 characters long' })
  fullName?: string;

  @IsOptional()
  @IsString({ message: 'Phone must be a string' })
  @MinLength(10, { message: 'Phone must be at least 10 characters long' })
  @MaxLength(20, { message: 'Phone must be at most 20 characters long' })
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Avatar URL must be at least 2 characters long' })
  @MaxLength(255, { message: 'Avatar URL must be at most 255 characters long' })
  avatarUrl?: string | null;
}
