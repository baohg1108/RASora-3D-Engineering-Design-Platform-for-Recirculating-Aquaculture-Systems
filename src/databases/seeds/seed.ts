import dataSource from '../../configs/typeorm-cli.config';
import { seedSpecies } from './species.seed';
import { seedEquipment } from './equipment.seed';

async function runSeed(): Promise<void> {
  try {
    await dataSource.initialize();

    console.log('Database connected');

    await seedSpecies(dataSource);
    await seedEquipment(dataSource);

    console.log('Seed completed successfully');
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

void runSeed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
