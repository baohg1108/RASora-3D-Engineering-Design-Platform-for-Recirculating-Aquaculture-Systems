import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsEnum,
  IsNumber,
  IsPositive,
  IsOptional,
  IsObject,
  Min,
  Max,
  MinLength,
} from 'class-validator';

import { WaterType } from '../../../../common/enums/water-type.enum';

export class CreateSpeciesDto {
  // Thông tin loài

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(150)
  nameVi!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(150)
  nameEn!: string;

  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  scientificName?: string | null;

  @IsNotEmpty()
  @IsEnum(WaterType)
  waterType!: WaterType;

  // Nhiệt độ
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(45)
  optimalTempMinC!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(45)
  optimalTempMaxC!: number;

  // độ pH cá rô phi khoảng 7,0 đén 8,5
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(14)
  optimalPhMin!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(14)
  optimalPhMax!: number;

  // Độ mặn
  @IsNotEmpty()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  salinityMinPpt?: number | null;

  @IsNotEmpty()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  salinityMaxPpt?: number | null;

  // 5. Alkalinity (mg/L)
  // 0-60: Nước mềm 61-120: nước hơi cứng 121-180: nước cứng, >181: nước rất cứng
  @IsNotEmpty()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1000)
  optimalAlkalinityMinMgL?: number | null;

  @IsNotEmpty()
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1000)
  optimalAlkalinityMaxMgL?: number | null;

  // 6. Water quality (mg/L)
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(20)
  maxTanMgL!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(1000)
  maxTssMgL!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(25)
  minDoMgL!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(100)
  maxCo2MgL!: number;

  // mật độ nuôi (kg/m³)
  // đối với cá rô phi thì khoảng 20-`30 kg/m³, cá tra khoảng 50-70 kg/m³, tôm sú khoảng 100-150 kg/m³, tôm thẻ khoảng 150-200 kg/m³
  // @IsNotEmpty()
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(500)
  defaultStockingDensityKgM3!: number;

  // tỉ lệ chuyển đổi thức ăn
  // khoảng 1,5-1,8kg thức ăn để cá tăng 1kg trọng lượng
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(10)
  defaultFcr!: number;

  // hệ số sinh học (g/kg feed)
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(100)
  tanExcretionGPerKgFeed!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(2000)
  tssProductionGPerKgFeed!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(2000)
  o2ConsumptionGPerKgFeed!: number;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  @Max(3000)
  co2ProductionGPerKgFeed!: number;

  // 10. Additional biological parameters
  @IsNotEmpty()
  @IsOptional()
  @IsObject()
  extraBioParams?: Record<string, unknown> | null;
}
