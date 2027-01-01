import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { EquipmentCategory } from '../../../common/enums/equipment-category.enum';
import {
  CreateEquipmentDto,
  V1_EQUIPMENT_CATEGORIES,
} from './dtos/create-equipment.dto';
import { QueryEquipmentDto } from './dtos/query-equipment.dto';
import { UpdateEquipmentDto } from './dtos/update-equipment.dto';
import { Equipment } from './entities/equipment.entity';

@Injectable()
export class EquipmentService {
  constructor(
    @InjectRepository(Equipment)
    private readonly equipmentRepository: Repository<Equipment>,
  ) {}

  // 1. Create equipment

  async create(dto: CreateEquipmentDto): Promise<Equipment> {
    const existingEquipment = await this.equipmentRepository.findOneBy({
      sku: dto.sku,
    });

    if (existingEquipment) {
      throw new ConflictException('Equipment SKU already exists');
    }

    const equipment = this.equipmentRepository.create({
      ...this.toEntityData(dto),
      isActive: true,
    });

    this.validateEquipment(equipment);

    return this.saveEquipment(equipment);
  }

  // 2. Get all active equipment, with search and category filter

  findAll(query: QueryEquipmentDto = {}): Promise<Equipment[]> {
    const queryBuilder = this.equipmentRepository
      .createQueryBuilder('equipment')
      .where('equipment.isActive = :isActive', { isActive: true });

    if (query.type !== undefined) {
      queryBuilder.andWhere('equipment.category = :category', {
        category: query.type,
      });
    }

    const keyword = query.q?.trim();

    if (keyword) {
      // Escape LIKE wildcards so the search matches a literal keyword.
      const escapedKeyword = keyword.replace(/[!%_]/g, '!$&');

      queryBuilder.andWhere(
        "(equipment.name ILIKE :keyword ESCAPE '!' OR equipment.sku ILIKE :keyword ESCAPE '!')",
        { keyword: `%${escapedKeyword}%` },
      );
    }

    return queryBuilder.orderBy('equipment.createdAt', 'DESC').getMany();
  }

  // 3. Get equipment by ID
  async findOne(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findOneBy({
      id,
      isActive: true,
    });

    if (!equipment) {
      throw new NotFoundException('Equipment not found');
    }

    return equipment;
  }

  // 4. Update equipment
  async update(id: string, dto: UpdateEquipmentDto): Promise<Equipment> {
    const equipment = await this.findOne(id);

    if (dto.sku !== undefined && dto.sku !== equipment.sku) {
      const existingEquipment = await this.equipmentRepository.findOneBy({
        sku: dto.sku,
      });

      if (existingEquipment) {
        throw new ConflictException('Equipment SKU already exists');
      }
    }

    this.equipmentRepository.merge(equipment, this.toEntityData(dto));

    this.validateEquipment(equipment);

    return this.saveEquipment(equipment);
  }

  // 5. Archive equipment without deleting the record
  async archive(id: string): Promise<void> {
    const equipment = await this.equipmentRepository.findOneBy({ id });

    if (!equipment) {
      throw new NotFoundException('Equipment not found');
    }

    if (!equipment.isActive) {
      return;
    }

    equipment.isActive = false;
    await this.equipmentRepository.save(equipment);
  }

  // 6. Convert incoming DTO values to entity properties
  private toEntityData(
    dto: CreateEquipmentDto | UpdateEquipmentDto,
  ): Partial<Equipment> {
    const data: Partial<Equipment> = {};

    if (dto.vendorId !== undefined) {
      data.vendorId = dto.vendorId;
    }

    if (dto.sku !== undefined) {
      data.sku = dto.sku;
    }

    if (dto.name !== undefined) {
      data.name = dto.name;
    }

    if (dto.category !== undefined) {
      data.category = dto.category;
    }

    if (dto.lengthM !== undefined) {
      data.lengthM = String(dto.lengthM);
    }

    if (dto.widthM !== undefined) {
      data.widthM = String(dto.widthM);
    }

    if (dto.heightM !== undefined) {
      data.heightM = String(dto.heightM);
    }

    if (dto.model3dUrl !== undefined) {
      data.model3dUrl = dto.model3dUrl;
    }

    if (dto.thumbnailUrl !== undefined) {
      data.thumbnailUrl = dto.thumbnailUrl;
    }

    if (dto.technicalSpecs !== undefined) {
      data.technicalSpecs = dto.technicalSpecs;
    }

    if (dto.unitPrice !== undefined) {
      data.unitPrice = String(dto.unitPrice);
    }

    if (dto.currency !== undefined) {
      data.currency = dto.currency;
    }

    if (dto.unit !== undefined) {
      data.unit = dto.unit;
    }

    return data;
  }

  // 7. Validate the complete equipment record after create or update
  private validateEquipment(equipment: Equipment): void {
    if (!V1_EQUIPMENT_CATEGORIES.includes(equipment.category)) {
      throw new BadRequestException('Unsupported equipment category for V1');
    }

    const price = Number(equipment.unitPrice);

    if (!Number.isFinite(price) || price < 0) {
      throw new BadRequestException('unitPrice must be a non-negative number');
    }

    this.validateDimensions(equipment);
    this.validateTechnicalSpecs(equipment);
  }

  // 8. Validate dimensions in meters
  private validateDimensions(equipment: Equipment): void {
    const dimensions = {
      lengthM: equipment.lengthM,
      widthM: equipment.widthM,
      heightM: equipment.heightM,
    };

    for (const [field, value] of Object.entries(dimensions)) {
      if (
        value == null ||
        !Number.isFinite(Number(value)) ||
        Number(value) <= 0
      ) {
        throw new BadRequestException(`${field} must be greater than zero`);
      }
    }

    if (
      equipment.category === EquipmentCategory.CULTURE_TANK &&
      Number(equipment.lengthM) !== Number(equipment.widthM)
    ) {
      throw new BadRequestException(
        'Circular tank lengthM and widthM must equal the tank diameter',
      );
    }
  }

  // 9. Validate technical specifications for each V1 category
  private validateTechnicalSpecs(equipment: Equipment): void {
    const specs = equipment.technicalSpecs;

    if (!specs || typeof specs !== 'object' || Array.isArray(specs)) {
      throw new BadRequestException('technicalSpecs must be a JSON object');
    }

    let requiredFields: string[];

    switch (equipment.category) {
      case EquipmentCategory.CULTURE_TANK:
        requiredFields = ['volumeM3'];
        break;
      case EquipmentCategory.MECHANICAL_FILTER:
        requiredFields = ['flowRateM3H'];
        break;
      case EquipmentCategory.BIOFILTER:
        requiredFields = ['volumeM3', 'mediaAreaM2'];
        break;
      case EquipmentCategory.PUMP:
        requiredFields = ['flowRateM3H', 'headM'];
        break;
      default:
        throw new BadRequestException('Unsupported equipment category for V1');
    }

    for (const field of requiredFields) {
      const value = specs[field];

      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        throw new BadRequestException(
          `technicalSpecs.${field} must be a positive number`,
        );
      }
    }
  }

  // 10. Save and handle unique constraint failures
  private async saveEquipment(equipment: Equipment): Promise<Equipment> {
    try {
      return await this.equipmentRepository.save(equipment);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Equipment SKU already exists');
      }

      throw error;
    }
  }
}
