import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Project } from './entities/project.entity';
import { ProjectMember } from './entities/project-member.entity';

import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';

import { ProjectOwnershipGuard } from '../../common/guards/project-ownership.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Project, ProjectMember])],

  controllers: [ProjectController],

  providers: [ProjectService, ProjectOwnershipGuard],

  exports: [ProjectService],
})
export class ProjectModule {}
