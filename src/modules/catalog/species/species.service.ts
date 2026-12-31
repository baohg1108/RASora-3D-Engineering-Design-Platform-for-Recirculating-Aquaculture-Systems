import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { SpeciesProfile } from './entities/species-profile.entity';
import { CreateSpeciesDto } from './dtos/create-species.dto';
import { UpdateSpeciesDto } from './dtos/update-species.dto';

const REQUIRED_NUMERIC_FIELDS = [
  'optimalTempMinC',
  'optimalTempMaxC',
  'optimalPhMin',
  'optimalPhMax',
  'maxTanMgL',
  'maxTssMgL',
  'minDoMgL',
  'maxCo2MgL',
  'defaultStockingDensityKgM3',
  'defaultFcr',
  'tanExcretionGPerKgFeed',
  'tssProductionGPerKgFeed',
  'o2ConsumptionGPerKgFeed',
  'co2ProductionGPerKgFeed',
] as const;

const OPTIONAL_NUMERIC_FIELDS = [
  'salinityMinPpt',
  'salinityMaxPpt',
  'optimalAlkalinityMinMgL',
  'optimalAlkalinityMaxMgL',
] as const;

@Injectable()
export class SpeciesService {
  constructor(
    @InjectRepository(SpeciesProfile)
    private readonly speciesRepository: Repository<SpeciesProfile>,
  ) {}

  // 1. Create species

  create(dto: CreateSpeciesDto): Promise<SpeciesProfile> {
    return this.speciesRepository
      .findOneBy({ code: dto.code })
      .then((existingSpecies) => {
        if (existingSpecies) {
          throw new ConflictException('Species code already exists');
        }

        const species = this.speciesRepository.create({
          ...this.toEntityData(dto),
          isActive: true,
        });

        this.validateRanges(species);

        return this.saveSpecies(species);
      });
  }

  // 2. Get all active species
  findAll(): Promise<SpeciesProfile[]> {
    return this.speciesRepository.find({
      where: {
        isActive: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // 3. Get species by ID

  async findOne(id: string): Promise<SpeciesProfile> {
    const species = await this.speciesRepository.findOneBy({
      id,
      isActive: true,
    });

    if (!species) {
      throw new NotFoundException('Species not found');
    }

    return species;
  }

  // 4. Update species

  async update(id: string, dto: UpdateSpeciesDto): Promise<SpeciesProfile> {
    const species = await this.findOne(id);

    if (dto.code !== undefined && dto.code !== species.code) {
      const existingSpecies = await this.speciesRepository.findOneBy({
        code: dto.code,
      });

      if (existingSpecies) {
        throw new ConflictException('Species code already exists');
      }
    }

    this.speciesRepository.merge(species, this.toEntityData(dto));

    this.validateRanges(species);

    return this.saveSpecies(species);
  }

  // 5. Archive species

  async archive(id: string): Promise<void> {
    const species = await this.speciesRepository.findOneBy({
      id,
    });

    if (!species) {
      throw new NotFoundException('Species not found');
    }

    if (!species.isActive) {
      return;
    }

    species.isActive = false;

    await this.speciesRepository.save(species);
  }

  // 6. Convert DTO number fields to decimal strings

  private toEntityData(
    dto: CreateSpeciesDto | UpdateSpeciesDto,
  ): Partial<SpeciesProfile> {
    const data: Partial<SpeciesProfile> = {};

    if (dto.code !== undefined) {
      data.code = dto.code;
    }

    if (dto.nameVi !== undefined) {
      data.nameVi = dto.nameVi;
    }

    if (dto.nameEn !== undefined) {
      data.nameEn = dto.nameEn;
    }

    if (dto.scientificName !== undefined) {
      data.scientificName = dto.scientificName;
    }

    if (dto.waterType !== undefined) {
      data.waterType = dto.waterType;
    }

    if (dto.extraBioParams !== undefined) {
      data.extraBioParams = dto.extraBioParams;
    }

    for (const field of REQUIRED_NUMERIC_FIELDS) {
      const value = dto[field];

      if (value !== undefined) {
        data[field] = String(value);
      }
    }

    for (const field of OPTIONAL_NUMERIC_FIELDS) {
      const value = dto[field];

      if (value !== undefined) {
        data[field] = value === null ? null : String(value);
      }
    }

    return data;
  }

  // 7. Validate biological parameter ranges

  private validateRanges(species: SpeciesProfile): void {
    this.validateMinMax(
      species.optimalTempMinC,
      species.optimalTempMaxC,
      'Temperature',
    );

    this.validateMinMax(species.optimalPhMin, species.optimalPhMax, 'pH');

    this.validateMinMax(
      species.salinityMinPpt,
      species.salinityMaxPpt,
      'Salinity',
    );

    this.validateMinMax(
      species.optimalAlkalinityMinMgL,
      species.optimalAlkalinityMaxMgL,
      'Alkalinity',
    );
  }

  private validateMinMax(
    min: string | null | undefined,
    max: string | null | undefined,
    field: string,
  ): void {
    if (min != null && max != null && Number(min) > Number(max)) {
      throw new BadRequestException(
        `${field}: minimum value must not exceed maximum value`,
      );
    }
  }

  // 8. Handle duplicate species codes

  private async saveSpecies(species: SpeciesProfile): Promise<SpeciesProfile> {
    try {
      return await this.speciesRepository.save(species);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Species code already exists');
      }

      throw error;
    }
  }
}
