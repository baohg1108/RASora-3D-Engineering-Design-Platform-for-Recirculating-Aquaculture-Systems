import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { EquipmentCategory } from '../../../../common/enums/equipment-category.enum';
import { V1_EQUIPMENT_CATEGORIES } from './create-equipment.dto';

export class QueryEquipmentDto {
  @ApiPropertyOptional({
    enum: ['CIRCULAR_TANK', 'MECHANICAL_FILTER', 'BIOFILTER', 'PUMP'],
    example: 'PUMP',
    description: 'Filter by equipment type',
  })
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') {
      return value;
    }

    switch (value.trim().toUpperCase()) {
      case 'CIRCULAR_TANK':
      case 'CULTURE_TANK':
        return EquipmentCategory.CULTURE_TANK;
      case 'MECHANICAL_FILTER':
        return EquipmentCategory.MECHANICAL_FILTER;
      case 'BIOFILTER':
        return EquipmentCategory.BIOFILTER;
      case 'PUMP':
        return EquipmentCategory.PUMP;
      default:
        return value;
    }
  })
  @IsOptional()
  @IsIn(V1_EQUIPMENT_CATEGORIES)
  type?: EquipmentCategory;

  @ApiPropertyOptional({ example: 'pump', maxLength: 200 })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @MaxLength(200)
  q?: string;
}
