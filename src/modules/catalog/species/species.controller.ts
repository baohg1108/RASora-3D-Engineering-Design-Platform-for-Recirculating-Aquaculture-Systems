import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  // UseGuards,
} from '@nestjs/common';

import { SpeciesService } from './species.service';
import { CreateSpeciesDto } from './dtos/create-species.dto';
import { UpdateSpeciesDto } from './dtos/update-species.dto';
// import { UserRole } from '../../common/enum/user-role.enum';
// import { Roles } from '../../common/decorators/roles.decorator';
// import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('catalog/species')
export class SpeciesController {
  constructor(private readonly speciesService: SpeciesService) {}

  // Create species
  @Post()
  // @UseGuards(RolesGuard)
  // @Roles(UserRole.ADMIN, UserRole.HEAD_DESIGNER)
  create(@Body() dto: CreateSpeciesDto) {
    return this.speciesService.create(dto);
  }

  // Get all
  @Get()
  findAll() {
    return this.speciesService.findAll();
  }

  // Get species ID
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.speciesService.findOne(id);
  }

  // Update species
  // @UseGuards(RolesGuard)
  // @Roles(UserRole.ADMIN, UserRole.HEAD_DESIGNER)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSpeciesDto,
  ) {
    return this.speciesService.update(id, dto);
  }

  // Archive species
  // @UseGuards(RolesGuard)
  // @Roles(UserRole.ADMIN, UserRole.HEAD_DESIGNER)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.speciesService.archive(id);
  }
}
