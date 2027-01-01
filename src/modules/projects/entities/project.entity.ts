import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { ProjectStatus } from '../../../common/enums/project-status.enum';
import { ProjectMember } from './project-member.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'code',
    type: 'varchar',
    length: 50,
    unique: true,
  })
  code!: string;

  @Column({
    name: 'name',
    type: 'varchar',
    length: 200,
  })
  name!: string;

  @Column({
    name: 'description',
    type: 'text',
    nullable: true,
  })
  description!: string | null;

  @Column({
    name: 'customer_id',
    type: 'uuid',
  })
  customerId!: string;

  @Column({
    name: 'head_designer_id',
    type: 'uuid',
  })
  headDesignerId!: string;

  @Column({
    name: 'source_template_id',
    type: 'uuid',
    nullable: true,
  })
  sourceTemplateId!: string | null;

  @Column({
    name: 'site_length_m',
    type: 'decimal',
    precision: 8,
    scale: 2,
  })
  siteLengthM!: string;

  @Column({
    name: 'site_width_m',
    type: 'decimal',
    precision: 8,
    scale: 2,
  })
  siteWidthM!: string;

  @Column({
    name: 'site_height_m',
    type: 'decimal',
    precision: 8,
    scale: 2,
    nullable: true,
  })
  siteHeightM!: string | null;

  @Column({
    name: 'site_address',
    type: 'text',
    nullable: true,
  })
  siteAddress!: string | null;

  @Column({
    name: 'budget_limit',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  budgetLimit!: string | null;

  @Column({
    name: 'currency',
    type: 'varchar',
    length: 10,
  })
  currency!: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: ProjectStatus,
    enumName: 'project_status',
    default: ProjectStatus.ACTIVE,
  })
  status!: ProjectStatus;

  @Column({
    name: 'archived_at',
    type: 'timestamp',
    nullable: true,
  })
  archivedAt!: Date | null;

  @Column({
    name: 'archived_by',
    type: 'uuid',
    nullable: true,
  })
  archivedBy!: string | null;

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

  @OneToMany(() => ProjectMember, (member) => member.project)
  members!: Relation<ProjectMember[]>;
}
