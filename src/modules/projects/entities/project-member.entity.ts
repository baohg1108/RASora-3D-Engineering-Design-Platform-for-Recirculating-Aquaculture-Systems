import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { ProjectMemberRole } from '../../../common/enums/project-member-role.enum';
import { Project } from './project.entity';

@Entity('project_members')
export class ProjectMember {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'project_id',
    type: 'uuid',
  })
  projectId!: string;

  @Column({
    name: 'user_id',
    type: 'uuid',
  })
  userId!: string;

  @Column({
    name: 'role_in_project',
    type: 'enum',
    enum: ProjectMemberRole,
    enumName: 'project_member_role',
  })
  roleInProject!: ProjectMemberRole;

  @Column({
    name: 'assigned_by',
    type: 'uuid',
  })
  assignedBy!: string;

  @CreateDateColumn({
    name: 'assigned_at',
    type: 'timestamp',
  })
  assignedAt!: Date;

  @ManyToOne(() => Project, (project) => project.members, {
    nullable: false,
  })
  @JoinColumn({
    name: 'project_id',
  })
  project!: Relation<Project>;
}
