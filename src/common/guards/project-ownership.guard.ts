import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { isUUID } from 'class-validator';

import { ProjectService } from '../../modules/projects/project.service';
import type { ProjectActor } from '../../modules/projects/project.service';

import { UserRole } from '../../common/enums/user-role.enum';

export interface ProjectRequest {
  user?: {
    id?: string;
    sub?: string;
    userId?: string;
    role?: UserRole;
  };

  params: Record<string, string | undefined>;
  method: string;
}

export function getProjectActor(request: ProjectRequest): ProjectActor {
  const user = request.user;

  const userId = user?.id ?? user?.sub ?? user?.userId;

  if (
    !userId ||
    !isUUID(userId) ||
    !user?.role ||
    !Object.values(UserRole).includes(user.role)
  ) {
    throw new UnauthorizedException('Invalid authenticated user');
  }

  return {
    id: userId,
    role: user.role,
  };
}

@Injectable()
export class ProjectOwnershipGuard implements CanActivate {
  constructor(private readonly projectService: ProjectService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ProjectRequest>();

    const actor = getProjectActor(request);

    const projectId = request.params.id;

    if (!projectId || !isUUID(projectId)) {
      throw new BadRequestException('Invalid project ID');
    }

    if (request.method === 'PATCH' && actor.role !== UserRole.HEAD_DESIGN) {
      throw new ForbiddenException('Only Head Designers can manage projects');
    }

    await this.projectService.findOne(projectId, actor);

    return true;
  }
}
