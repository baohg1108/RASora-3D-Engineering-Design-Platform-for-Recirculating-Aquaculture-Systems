import type { DataSource } from 'typeorm';
import { Equipment } from '../../modules/catalog/equipment/entities/equipment.entity';
import { EquipmentCategory } from '../../common/enums/equipment-category.enum';

type EquipmentSeedItem = Pick<
  Equipment,
  | 'sku'
  | 'name'
  | 'category'
  | 'lengthM'
  | 'widthM'
  | 'heightM'
  | 'technicalSpecs'
  | 'unitPrice'
>;

const equipmentItems: EquipmentSeedItem[] = [
  // 1. Circular culture tanks (length = width = diameter, in meters).
  {
    sku: 'TANK-001',
    name: 'Demo Circular Tank D2',
    category: EquipmentCategory.CULTURE_TANK,
    lengthM: '2.000',
    widthM: '2.000',
    heightM: '1.200',
    technicalSpecs: { volumeM3: 3 },
    unitPrice: '8000000.00',
  },
  {
    sku: 'TANK-002',
    name: 'Demo Circular Tank D3',
    category: EquipmentCategory.CULTURE_TANK,
    lengthM: '3.000',
    widthM: '3.000',
    heightM: '1.500',
    technicalSpecs: { volumeM3: 9 },
    unitPrice: '15000000.00',
  },
  {
    sku: 'TANK-003',
    name: 'Demo Circular Tank D4',
    category: EquipmentCategory.CULTURE_TANK,
    lengthM: '4.000',
    widthM: '4.000',
    heightM: '1.600',
    technicalSpecs: { volumeM3: 18 },
    unitPrice: '25000000.00',
  },

  // 2. Mechanical filters (flow rate in m3/h).
  {
    sku: 'FILTER-001',
    name: 'Demo Mechanical Filter 10 m3/h',
    category: EquipmentCategory.MECHANICAL_FILTER,
    lengthM: '0.800',
    widthM: '0.600',
    heightM: '0.800',
    technicalSpecs: { flowRateM3H: 10 },
    unitPrice: '12000000.00',
  },
  {
    sku: 'FILTER-002',
    name: 'Demo Mechanical Filter 25 m3/h',
    category: EquipmentCategory.MECHANICAL_FILTER,
    lengthM: '1.200',
    widthM: '0.800',
    heightM: '1.000',
    technicalSpecs: { flowRateM3H: 25 },
    unitPrice: '24000000.00',
  },
  {
    sku: 'FILTER-003',
    name: 'Demo Mechanical Filter 50 m3/h',
    category: EquipmentCategory.MECHANICAL_FILTER,
    lengthM: '1.600',
    widthM: '1.200',
    heightM: '1.300',
    technicalSpecs: { flowRateM3H: 50 },
    unitPrice: '42000000.00',
  },

  // 3. Biofilters (volume in m3, total media surface area in m2).
  {
    sku: 'BIOFILTER-001',
    name: 'Demo Biofilter 0.6 m3',
    category: EquipmentCategory.BIOFILTER,
    lengthM: '0.800',
    widthM: '0.800',
    heightM: '1.200',
    technicalSpecs: { volumeM3: 0.6, mediaAreaM2: 150 },
    unitPrice: '10000000.00',
  },
  {
    sku: 'BIOFILTER-002',
    name: 'Demo Biofilter 1.5 m3',
    category: EquipmentCategory.BIOFILTER,
    lengthM: '1.200',
    widthM: '1.200',
    heightM: '1.500',
    technicalSpecs: { volumeM3: 1.5, mediaAreaM2: 375 },
    unitPrice: '18000000.00',
  },
  {
    sku: 'BIOFILTER-003',
    name: 'Demo Biofilter 3.5 m3',
    category: EquipmentCategory.BIOFILTER,
    lengthM: '1.800',
    widthM: '1.500',
    heightM: '1.800',
    technicalSpecs: { volumeM3: 3.5, mediaAreaM2: 875 },
    unitPrice: '35000000.00',
  },

  // 4. Water pumps (illustrative flow and head, not certified pump curves).
  {
    sku: 'PUMP-001',
    name: 'Demo Water Pump 10 m3/h',
    category: EquipmentCategory.PUMP,
    lengthM: '0.350',
    widthM: '0.200',
    heightM: '0.250',
    technicalSpecs: { flowRateM3H: 10, headM: 5 },
    unitPrice: '2500000.00',
  },
  {
    sku: 'PUMP-002',
    name: 'Demo Water Pump 25 m3/h',
    category: EquipmentCategory.PUMP,
    lengthM: '0.500',
    widthM: '0.300',
    heightM: '0.350',
    technicalSpecs: { flowRateM3H: 25, headM: 8 },
    unitPrice: '5500000.00',
  },
  {
    sku: 'PUMP-003',
    name: 'Demo Water Pump 50 m3/h',
    category: EquipmentCategory.PUMP,
    lengthM: '0.650',
    widthM: '0.400',
    heightM: '0.450',
    technicalSpecs: { flowRateM3H: 50, headM: 12 },
    unitPrice: '11000000.00',
  },
];

/**
 * Development/test fixtures only. Prices, capacities, and dimensions
 * are illustrative, not supplier quotations or validated design data.
 */
export async function seedEquipment(dataSource: DataSource): Promise<void> {
  if (!['development', 'test'].includes(process.env.NODE_ENV ?? '')) {
    throw new Error('Equipment seed is only enabled in development or test.');
  }

  const repository = dataSource.getRepository(Equipment);
  let created = 0;
  let skipped = 0;

  for (const item of equipmentItems) {
    // Preserve existing equipment, even if it has been archived.
    const existing = await repository.findOneBy({ sku: item.sku });

    if (existing) {
      skipped++;
      continue;
    }

    const equipment = repository.create({
      ...item,
      technicalSpecs: {
        ...item.technicalSpecs,
        sampleOnly: true,
      },
      currency: 'VND',
      unit: 'unit',
      isActive: true,
    });

    await repository.save(equipment);

    created++;
    console.log(`[seed:equipment] Created: ${item.sku}`);
  }

  console.log(
    `[seed:equipment] Completed: ${created} created, ${skipped} skipped.`,
  );
}
