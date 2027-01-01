import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsNumber,
  MinLength,
  MaxLength,
  Min,
  Max,
  Matches,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({
    example: 'RAS-001',
    description: 'Project code',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(50)
  code!: string;

  @ApiProperty({
    example: 'Freshwater Tilapia RAS System',
    description: 'Project name',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'Design a recirculating aquaculture system',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  description?: string | null;

  @ApiProperty({
    format: 'uuid',
    description: 'Customer ID',
  })
  @IsUUID()
  @IsNotEmpty()
  customerId!: string;

  @ApiProperty({
    format: 'uuid',
    description: 'Designer ID',
  })
  @IsUUID()
  @IsNotEmpty()
  designerId!: string;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'Source design template ID',
  })
  @IsOptional()
  @IsUUID()
  @IsNotEmpty()
  sourceTemplateId?: string | null;

  @ApiProperty({
    example: 40,
    description: 'Site length in meters',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsNotEmpty()
  @Min(1)
  @Max(999999)
  siteLengthM!: number;

  @ApiProperty({
    example: 25,
    description: 'Site width in meters',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsNotEmpty()
  @Min(1)
  @Max(999999)
  siteWidthM!: number;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    example: 5,
    description: 'Site height in meters',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsNotEmpty()
  @Min(1)
  @Max(999999)
  siteHeightM?: number | null;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'Ho Chi Minh City, Vietnam',
    description: 'Project site address',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  siteAddress?: string | null;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    example: 500000000,
    description: 'Maximum project budget',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsNotEmpty()
  @Min(0)
  @Max(9999999999999)
  budgetLimit?: number | null;

  @ApiProperty({
    example: 'VND',
    description: 'Project currency',
    minLength: 3,
    maxLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(3)
  @Matches(/^[A-Z]{3}$/)
  currency!: string;
}
