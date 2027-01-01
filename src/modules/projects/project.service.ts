import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
  Repository,
  DataSource,
  EntityManager,
  ILike,
  QueryFailedError,
} from 'typeorm';

import type { FindOptionsWhere } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { Project } from './entities/project.entity';
import { ProjectMember } from './entities/project-member.entity';
import { User } from '../users/entities/user.entity';

import { CreateProjectDto } from './dtos/create-project.dto';
import { UpdateProjectDto } from './dtos/update-project.dto';
import { ProjectResponseDto } from './dtos/project-response.dto';

import { UserRole } from '../../common/enums/user-role.enum';
import { ProjectStatus } from '../../common/enums/project-status.enum';
import { ProjectMemberRole } from '../../common/enums/project-member-role.enum';

export interface ProjectActor {
  id: string;
  role: UserRole;
}

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    private readonly dataSource: DataSource,
  ) {}

  // create project
  async create(
    createProjectDto: CreateProjectDto,
    actor: ProjectActor,
  ): Promise<ProjectResponseDto> {
    this.ensureHeadDesigner(actor);

    try {
      return await this.dataSource.transaction(async (manager) => {
        const projectRepository = manager.getRepository(Project);

        const memberRepository = manager.getRepository(ProjectMember);

        await this.validateAssignedUsers(
          manager,
          createProjectDto.designerId,
          createProjectDto.customerId,
        );

        const existingProject = await projectRepository.findOne({
          where: {
            code: createProjectDto.code,
          },
        });

        if (existingProject) {
          throw new ConflictException('Project code already exists');
        }

        const project = projectRepository.create({
          ...this.toEntityData(createProjectDto),
          customerId: createProjectDto.customerId,
          headDesignerId: actor.id,
          status: ProjectStatus.ACTIVE,
        });

        const savedProject = await projectRepository.save(project);

        const members = memberRepository.create([
          {
            projectId: savedProject.id,
            userId: actor.id,
            roleInProject: ProjectMemberRole.HEAD_DESIGNER,
            assignedBy: actor.id,
          },
          {
            projectId: savedProject.id,
            userId: createProjectDto.designerId,
            roleInProject: ProjectMemberRole.DESIGNER,
            assignedBy: actor.id,
          },
          {
            projectId: savedProject.id,
            userId: createProjectDto.customerId,
            roleInProject: ProjectMemberRole.CUSTOMER,
            assignedBy: actor.id,
          },
        ]);

        savedProject.members = await memberRepository.save(members);

        return plainToInstance(ProjectResponseDto, savedProject, {
          excludeExtraneousValues: true,
        });
      });
    } catch (error) {
      return this.handleDatabaseError(error);
    }
  }

  // get all projects
  // get all projects
  async findAll(
    query: Record<string, unknown>,
    actor: ProjectActor,
  ): Promise<ProjectResponseDto[]> {
    const unexpectedField = Object.keys(query).find(
      (key) => key !== 'q' && key !== 'status',
    );

    if (unexpectedField) {
      throw new BadRequestException(
        `Invalid query parameter: ${unexpectedField}`,
      );
    }

    let status: ProjectStatus.ACTIVE | ProjectStatus.ARCHIVED =
      ProjectStatus.ACTIVE;

    if (query.status !== undefined) {
      if (typeof query.status !== 'string') {
        throw new BadRequestException('Invalid project status');
      }

      const normalizedStatus = query.status.trim().toLowerCase();

      switch (normalizedStatus) {
        case 'active':
          status = ProjectStatus.ACTIVE;
          break;

        case 'archived':
          status = ProjectStatus.ARCHIVED;
          break;

        default:
          throw new BadRequestException('Invalid project status');
      }
    }

    let keyword: string | undefined;

    if (query.q !== undefined) {
      if (typeof query.q !== 'string') {
        throw new BadRequestException('Invalid search keyword');
      }

      keyword = query.q.trim();

      if (keyword.length === 0 || keyword.length > 200) {
        throw new BadRequestException(
          'Search keyword must contain between 1 and 200 characters',
        );
      }
    }

    const where: FindOptionsWhere<Project> = {
      ...this.getRoleScope(actor),
      status,
    };

    if (!keyword) {
      const existingProjects = await this.projectRepository.find({
        where,
        order: {
          createdAt: 'DESC',
        },
      });

      return plainToInstance(ProjectResponseDto, existingProjects, {
        excludeExtraneousValues: true,
      });
    }

    const escapedKeyword = keyword.replace(/[\\%_]/g, (value) => `\\${value}`);

    const searchPattern = `%${escapedKeyword}%`;

    const existingProjects = await this.projectRepository.find({
      where: [
        {
          ...where,
          name: ILike(searchPattern),
        },
        {
          ...where,
          code: ILike(searchPattern),
        },
      ],
      order: {
        createdAt: 'DESC',
      },
    });

    return plainToInstance(ProjectResponseDto, existingProjects, {
      excludeExtraneousValues: true,
    });
  }

  // get project by id
  async findOne(id: string, actor: ProjectActor): Promise<ProjectResponseDto> {
    const existingProject = await this.projectRepository.findOne({
      where: {
        ...this.getRoleScope(actor),
        id,
      },
      relations: {
        members: true,
      },
      relationLoadStrategy: 'query',
    });

    if (!existingProject) {
      throw new NotFoundException('Project not found');
    }

    return plainToInstance(ProjectResponseDto, existingProject, {
      excludeExtraneousValues: true,
    });
  }

  // update project
  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    actor: ProjectActor,
  ): Promise<ProjectResponseDto> {
    this.ensureHeadDesigner(actor);

    if (Object.keys(updateProjectDto).length === 0) {
      throw new BadRequestException('No data provided for update');
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const projectRepository = manager.getRepository(Project);

        const existingProject = await this.findOwnedProjectForWrite(
          manager,
          id,
          actor,
        );

        if (existingProject.status !== ProjectStatus.ACTIVE) {
          throw new BadRequestException('Only active projects can be updated');
        }

        if (
          updateProjectDto.code !== undefined &&
          updateProjectDto.code !== existingProject.code
        ) {
          const duplicateProject = await projectRepository.findOne({
            where: {
              code: updateProjectDto.code,
            },
          });

          if (duplicateProject) {
            throw new ConflictException('Project code already exists');
          }
        }

        const updatedProject = projectRepository.merge(
          existingProject,
          this.toEntityData(updateProjectDto),
        );

        const savedProject = await projectRepository.save(updatedProject);

        return plainToInstance(ProjectResponseDto, savedProject, {
          excludeExtraneousValues: true,
        });
      });
    } catch (error) {
      return this.handleDatabaseError(error);
    }
  }

  // archive project
  async archive(id: string, actor: ProjectActor): Promise<ProjectResponseDto> {
    this.ensureHeadDesigner(actor);

    return this.dataSource.transaction(async (manager) => {
      const projectRepository = manager.getRepository(Project);

      const existingProject = await this.findOwnedProjectForWrite(
        manager,
        id,
        actor,
      );

      if (existingProject.status === ProjectStatus.ARCHIVED) {
        return plainToInstance(ProjectResponseDto, existingProject, {
          excludeExtraneousValues: true,
        });
      }

      existingProject.status = ProjectStatus.ARCHIVED;
      existingProject.archivedAt = new Date();
      existingProject.archivedBy = actor.id;

      const archivedProject = await projectRepository.save(existingProject);

      return plainToInstance(ProjectResponseDto, archivedProject, {
        excludeExtraneousValues: true,
      });
    });
  }

  // validate assigned users
  private async validateAssignedUsers(
    manager: EntityManager,
    designerId: string,
    customerId: string,
  ): Promise<void> {
    const userRepository = manager.getRepository(User);

    const existingDesigner = await userRepository.findOne({
      where: {
        id: designerId,
        role: UserRole.DESIGN,
        isActive: true,
      },
    });

    if (!existingDesigner) {
      throw new BadRequestException('Invalid designer ID or role');
    }

    const existingCustomer = await userRepository.findOne({
      where: {
        id: customerId,
        role: UserRole.USER,
        isActive: true,
      },
    });

    if (!existingCustomer) {
      throw new BadRequestException('Invalid customer ID or role');
    }
  }

  // get project access conditions by role
  private getRoleScope(actor: ProjectActor): FindOptionsWhere<Project> {
    switch (actor.role) {
      case UserRole.HEAD_DESIGN:
        return {
          headDesignerId: actor.id,
        };

      case UserRole.DESIGN:
        return {
          members: {
            userId: actor.id,
            roleInProject: ProjectMemberRole.DESIGNER,
          },
        };

      case UserRole.USER:
        return {
          customerId: actor.id,
          members: {
            userId: actor.id,
            roleInProject: ProjectMemberRole.CUSTOMER,
          },
        };

      default:
        throw new ForbiddenException(
          'You do not have permission to access projects',
        );
    }
  }

  // get owned project for update or archive
  private async findOwnedProjectForWrite(
    manager: EntityManager,
    id: string,
    actor: ProjectActor,
  ): Promise<Project> {
    const existingProject = await manager.getRepository(Project).findOne({
      where: {
        id,
        headDesignerId: actor.id,
      },
      lock: {
        mode: 'pessimistic_write',
      },
    });

    if (!existingProject) {
      throw new NotFoundException('Project not found');
    }

    return existingProject;
  }

  // convert dto to entity data
  private toEntityData(
    dto: CreateProjectDto | UpdateProjectDto,
  ): Partial<Project> {
    const data: Partial<Project> = {};

    if (dto.code !== undefined) {
      data.code = dto.code;
    }

    if (dto.name !== undefined) {
      data.name = dto.name;
    }

    if (dto.description !== undefined) {
      data.description = dto.description;
    }

    if (dto.sourceTemplateId !== undefined) {
      data.sourceTemplateId = dto.sourceTemplateId;
    }

    if (dto.siteLengthM !== undefined) {
      data.siteLengthM = String(dto.siteLengthM);
    }

    if (dto.siteWidthM !== undefined) {
      data.siteWidthM = String(dto.siteWidthM);
    }

    if (dto.siteHeightM !== undefined) {
      data.siteHeightM =
        dto.siteHeightM === null ? null : String(dto.siteHeightM);
    }

    if (dto.siteAddress !== undefined) {
      data.siteAddress = dto.siteAddress;
    }

    if (dto.budgetLimit !== undefined) {
      data.budgetLimit =
        dto.budgetLimit === null ? null : String(dto.budgetLimit);
    }

    if (dto.currency !== undefined) {
      data.currency = dto.currency;
    }

    return data;
  }

  // check head designer permission
  private ensureHeadDesigner(actor: ProjectActor): void {
    if (actor.role !== UserRole.HEAD_DESIGN) {
      throw new ForbiddenException('Only Head Designers can manage projects');
    }
  }

  // handle database errors
  private handleDatabaseError(error: unknown): never {
    const driverError =
      error instanceof QueryFailedError
        ? (error.driverError as { code?: string })
        : undefined;

    if (driverError?.code === '23505') {
      throw new ConflictException('Project code already exists');
    }

    throw error;
  }
}
