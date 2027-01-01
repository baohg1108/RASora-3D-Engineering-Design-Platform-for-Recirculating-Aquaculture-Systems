import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { EquipmentCategory } from '../../../../common/enums/equipment-category.enum';

@Entity('equipment_catalog')
export class Equipment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'vendor_id',
    type: 'uuid',
    nullable: true,
  })
  vendorId!: string | null;

  @Column({
    name: 'sku',
    type: 'varchar',
    length: 100,
    unique: true,
  })
  sku!: string;

  @Column({
    name: 'name',
    type: 'varchar',
    length: 200,
  })
  name!: string;

  @Column({
    name: 'category',
    type: 'enum',
    enum: EquipmentCategory,
    enumName: 'equipment_category',
  })
  category!: EquipmentCategory;

  @Column({
    name: 'length_m',
    type: 'decimal',
    precision: 8,
    scale: 3,
    nullable: true,
  })
  lengthM!: string | null;

  @Column({
    name: 'width_m',
    type: 'decimal',
    precision: 8,
    scale: 3,
    nullable: true,
  })
  widthM!: string | null;

  @Column({
    name: 'height_m',
    type: 'decimal',
    precision: 8,
    scale: 3,
  })
  heightM!: string;

  @Column({
    name: 'model_3d_url',
    type: 'text',
    nullable: true,
  })
  model3dUrl!: string | null;

  @Column({
    name: 'thumbnail_url',
    type: 'text',
    nullable: true,
  })
  thumbnailUrl!: string | null;

  @Column({
    name: 'technical_specs',
    type: 'jsonb',
  })
  technicalSpecs!: Record<string, unknown>;

  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 15,
    scale: 2,
  })
  unitPrice!: string;

  @Column({
    name: 'currency',
    type: 'varchar',
    length: 10,
    default: 'VND',
  })
  currency!: string;

  @Column({
    name: 'unit',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  unit!: string | null;

  @Column({
    name: 'material',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  material!: string | null;

  @Column({
    name: 'is_corrosion_resistant',
    type: 'boolean',
    default: false,
  })
  isCorrosionResistant!: boolean;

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
