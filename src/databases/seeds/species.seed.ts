import type { DataSource } from 'typeorm';

import { SpeciesProfile } from '../../modules/catalog/species/entities/species-profile.entity';
import { WaterType } from '../../common/enums/water-type.enum';

export async function seedSpecies(dataSource: DataSource): Promise<void> {
  const repository = dataSource.getRepository(SpeciesProfile);

  const code = 'TILAPIA_FRESHWATER';

  const existing = await repository.findOneBy({
    code,
  });

  if (existing) {
    console.log('[seed:species] Tilapia already exists.');
    return;
  }

  const species = repository.create({
    code,
    nameVi: 'Cá rô phi nước ngọt',
    nameEn: 'Freshwater Tilapia',
    scientificName: 'Oreochromis niloticus',

    waterType: WaterType.FRESHWATER,

    // Temperature (°C)
    optimalTempMinC: '27.00',
    optimalTempMaxC: '30.00',

    // pH
    optimalPhMin: '6.00',
    optimalPhMax: '8.50',

    // Salinity (ppt)
    salinityMinPpt: '0.00',
    salinityMaxPpt: '0.50',

    // Alkalinity (mg/L)
    optimalAlkalinityMinMgL: '80.00',
    optimalAlkalinityMaxMgL: '150.00',

    // Water quality (mg/L)
    maxTanMgL: '1.000',
    maxTssMgL: '15.00',
    minDoMgL: '5.000',
    maxCo2MgL: '15.000',

    // Stocking density and feed conversion ratio
    defaultStockingDensityKgM3: '30.00',
    defaultFcr: '1.89',

    // Biological coefficients (g/kg feed)
    tanExcretionGPerKgFeed: '29.440',
    tssProductionGPerKgFeed: '250.000',
    o2ConsumptionGPerKgFeed: '500.000',
    co2ProductionGPerKgFeed: '600.000',

    extraBioParams: {
      reviewStatus: 'PROVISIONAL',
      intendedUse: 'LOCAL_DEVELOPMENT_REFERENCE',
      designApproved: false,
      feedProteinFraction: 0.32,
    },

    isActive: true,
  });

  await repository.save(species);

  console.log('[seed:species] Tilapia created successfully.');
}
