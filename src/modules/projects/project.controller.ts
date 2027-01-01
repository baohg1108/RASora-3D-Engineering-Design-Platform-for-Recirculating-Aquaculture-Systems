import {
  Controller,
  Body,
  Post,
  Patch,
  Param,
  ParseUUIDPipe,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { ProjectService } from './project.service';
import { CreateProjectDto } from './dtos/create-project.dto';
import { UpdateProjectDto } from './dtos/update-project.dto';
import { Roles } from '../../common/decorators/role.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import {
  ProjectOwnershipGuard,
  getProjectActor,
} from '../../common/guards/project-ownership.guard';
import type { ProjectRequest } from '../../common/guards/project-ownership.guard';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Roles(UserRole.HEAD_DESIGN)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateProjectDto, @Req() request: ProjectRequest) {
    return this.projectService.create(dto, getProjectActor(request));
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({
    name: 'q',
    required: false,
    type: String,
    example: 'RAS',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['ACTIVE', 'ARCHIVED'],
  })
  findAll(
    @Query() query: Record<string, unknown>,
    @Req() request: ProjectRequest,
  ) {
    return this.projectService.findAll(query, getProjectActor(request));
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ProjectOwnershipGuard)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: ProjectRequest,
  ) {
    return this.projectService.findOne(id, getProjectActor(request));
  }

  @Roles(UserRole.HEAD_DESIGN)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ProjectOwnershipGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectDto,
    @Req() request: ProjectRequest,
  ) {
    return this.projectService.update(id, dto, getProjectActor(request));
  }

  @Roles(UserRole.HEAD_DESIGN)
  @Patch(':id/archive')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ProjectOwnershipGuard)
  archive(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: ProjectRequest,
  ) {
    return this.projectService.archive(id, getProjectActor(request));
  }
}
