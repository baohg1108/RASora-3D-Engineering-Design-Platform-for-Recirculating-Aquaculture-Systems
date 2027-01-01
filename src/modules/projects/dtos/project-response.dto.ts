import { Exclude, Expose, Type } from 'class-transformer';
import { ProjectStatus } from '../../../common/enums/project-status.enum';
import { ProjectMemberRole } from '../../../common/enums/project-member-role.enum';

@Exclude()
export class ProjectMemberResponseDto {
  @Expose()
  id!: string;

  @Expose()
  projectId!: string;

  @Expose()
  userId!: string;

  @Expose()
  roleInProject!: ProjectMemberRole;

  @Expose()
  assignedBy!: string;

  @Expose()
  assignedAt!: Date;
}

@Exclude()
export class ProjectResponseDto {
  @Expose()
  id!: string;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string | null;

  @Expose()
  customerId!: string;

  @Expose()
  headDesignerId!: string;

  @Expose()
  sourceTemplateId!: string | null;

  @Expose()
  siteLengthM!: string;

  @Expose()
  siteWidthM!: string;

  @Expose()
  siteHeightM!: string | null;

  @Expose()
  siteAddress!: string | null;

  @Expose()
  budgetLimit!: string | null;

  @Expose()
  currency!: string;

  @Expose()
  status!: ProjectStatus;

  @Expose()
  archivedAt!: Date | null;

  @Expose()
  archivedBy!: string | null;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;

  @Expose()
  @Type(() => ProjectMemberResponseDto)
  members?: ProjectMemberResponseDto[];
}
