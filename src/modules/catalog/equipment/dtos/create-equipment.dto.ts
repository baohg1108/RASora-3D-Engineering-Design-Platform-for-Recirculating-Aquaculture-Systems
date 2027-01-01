import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

import { EquipmentCategory } from '../../../../common/enums/equipment-category.enum';

export const V1_EQUIPMENT_CATEGORIES = [
  EquipmentCategory.CULTURE_TANK,
  EquipmentCategory.MECHANICAL_FILTER,
  EquipmentCategory.BIOFILTER,
  EquipmentCategory.PUMP,
];

export class CreateEquipmentDto {
  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    nullable: true,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsUUID()
  vendorId?: string | null;

  @ApiProperty({
    example: 'PUMP-001',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(100)
  sku!: string;

  @ApiProperty({
    example: 'Water Pump 20',
    minLength: 1,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @ApiProperty({
    enum: V1_EQUIPMENT_CATEGORIES,
    example: EquipmentCategory.PUMP,
  })
  @IsNotEmpty()
  @IsIn(V1_EQUIPMENT_CATEGORIES)
  category!: EquipmentCategory;

  @ApiProperty({
    example: 0.5,
    description: 'Length in meters. Use the diameter for a circular tank.',
    minimum: 0,
    exclusiveMinimum: true,
    maximum: 100,
  })
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(100)
  lengthM!: number;

  @ApiProperty({
    example: 0.25,
    description: 'Width in meters. Use the diameter for a circular tank.',
    minimum: 0,
    exclusiveMinimum: true,
    maximum: 100,
  })
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(100)
  widthM!: number;

  @ApiProperty({
    example: 0.3,
    description: 'Height in meters',
    minimum: 0,
    exclusiveMinimum: true,
    maximum: 30,
  })
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(30)
  heightM!: number;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    minLength: 1,
    maxLength: 2048,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(2048)
  model3dUrl?: string | null;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    minLength: 1,
    maxLength: 2048,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(2048)
  thumbnailUrl?: string | null;

  @ApiProperty({
    type: 'object',
    additionalProperties: true,
    description: 'Technical specifications; required keys depend on category',
    example: {
      flowRateM3H: 20,
      headM: 10,
    },
  })
  @IsNotEmpty()
  @IsObject()
  @IsNotEmptyObject()
  technicalSpecs!: Record<string, unknown>;

  @ApiProperty({
    example: 5000000,
    minimum: 0,
    maximum: 10000000000,
  })
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10000000000)
  unitPrice!: number;

  @ApiPropertyOptional({
    example: 'VND',
    minLength: 3,
    maxLength: 3,
    default: 'VND',
  })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  @MaxLength(3)
  @Matches(/^[A-Z]{3}$/)
  currency?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'unit',
    minLength: 1,
    maxLength: 30,
    nullable: true,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @Matches(/\S/)
  @MinLength(1)
  @MaxLength(30)
  unit?: string | null;
}
