import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { WaterType } from '../../../../common/enums/water-type.enum';

@Entity('species_profiles')
export class SpeciesProfile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
  })
  code!: string;

  @Column({
    name: 'name_vi',
    type: 'varchar',
    length: 150,
  })
  nameVi!: string;

  @Column({
    name: 'name_en',
    type: 'varchar',
    length: 150,
  })
  nameEn!: string;

  @Column({
    name: 'scientific_name',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  scientificName!: string | null;

  @Column({
    name: 'water_type',
    type: 'enum',
    enum: WaterType,
    enumName: 'water_type',
  })
  waterType!: WaterType;

  @Column({
    name: 'optimal_temp_min_c',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  optimalTempMinC!: string;

  @Column({
    name: 'optimal_temp_max_c',
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  optimalTempMaxC!: string;

  @Column({
    name: 'optimal_ph_min',
    type: 'decimal',
    precision: 4,
    scale: 2,
  })
  optimalPhMin!: string;

  @Column({
    name: 'optimal_ph_max',
    type: 'decimal',
    precision: 4,
    scale: 2,
  })
  optimalPhMax!: string;

  @Column({
    name: 'salinity_min_ppt',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  salinityMinPpt!: string | null;

  @Column({
    name: 'salinity_max_ppt',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  salinityMaxPpt!: string | null;

  @Column({
    name: 'optimal_alkalinity_min_mg_l',
    type: 'decimal',
    precision: 6,
    scale: 2,
    nullable: true,
  })
  optimalAlkalinityMinMgL!: string | null;

  @Column({
    name: 'optimal_alkalinity_max_mg_l',
    type: 'decimal',
    precision: 6,
    scale: 2,
    nullable: true,
  })
  optimalAlkalinityMaxMgL!: string | null;

  @Column({
    name: 'max_tan_mg_l',
    type: 'decimal',
    precision: 6,
    scale: 3,
  })
  maxTanMgL!: string;

  @Column({
    name: 'max_tss_mg_l',
    type: 'decimal',
    precision: 6,
    scale: 2,
  })
  maxTssMgL!: string;

  @Column({
    name: 'min_do_mg_l',
    type: 'decimal',
    precision: 6,
    scale: 3,
  })
  minDoMgL!: string;

  @Column({
    name: 'max_co2_mg_l',
    type: 'decimal',
    precision: 6,
    scale: 3,
  })
  maxCo2MgL!: string;

  @Column({
    name: 'default_stocking_density_kg_m3',
    type: 'decimal',
    precision: 8,
    scale: 2,
  })
  defaultStockingDensityKgM3!: string;

  @Column({
    name: 'default_fcr',
    type: 'decimal',
    precision: 4,
    scale: 2,
  })
  defaultFcr!: string;

  @Column({
    name: 'tan_excretion_g_per_kg_feed',
    type: 'decimal',
    precision: 8,
    scale: 3,
  })
  tanExcretionGPerKgFeed!: string;

  @Column({
    name: 'tss_production_g_per_kg_feed',
    type: 'decimal',
    precision: 8,
    scale: 3,
  })
  tssProductionGPerKgFeed!: string;

  @Column({
    name: 'o2_consumption_g_per_kg_feed',
    type: 'decimal',
    precision: 8,
    scale: 3,
  })
  o2ConsumptionGPerKgFeed!: string;

  @Column({
    name: 'co2_production_g_per_kg_feed',
    type: 'decimal',
    precision: 8,
    scale: 3,
  })
  co2ProductionGPerKgFeed!: string;

  @Column({
    name: 'extra_bio_params',
    type: 'jsonb',
    nullable: true,
  })
  extraBioParams!: Record<string, unknown> | null;

  @Column({
    name: 'is_active',
    type: 'boolean',
    default: true,
  })
  isActive!: boolean;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
  })
  updatedAt!: Date;
}
