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
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

import { SpeciesService } from './species.service';
import { CreateSpeciesDto } from './dtos/create-species.dto';
import { UpdateSpeciesDto } from './dtos/update-species.dto';
import { Roles } from '../../../common/decorators/role.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';

@ApiTags('Species')
@ApiBearerAuth()
@Controller('catalog/species')
export class SpeciesController {
  constructor(private readonly speciesService: SpeciesService) {}

  @Roles(UserRole.ADMIN)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateSpeciesDto) {
    return this.speciesService.create(dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll() {
    return this.speciesService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.speciesService.findOne(id);
  }

  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSpeciesDto,
  ) {
    return this.speciesService.update(id, dto);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.speciesService.archive(id);
  }
}
