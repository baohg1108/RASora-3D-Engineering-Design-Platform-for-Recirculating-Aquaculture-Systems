// import { DataSource } from 'typeorm';
// import { config } from 'dotenv';

// config({ path: `.env.${process.env.NODE_ENV ?? 'development'}` });

// export default new DataSource({
//   type: 'postgres',
//   host: process.env.DB_HOST,
//   port: Number(process.env.DB_PORT),
//   username: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   synchronize: false,
//   entities: [__dirname + '/../**/*.entity{.ts,.js}'],
//   migrations: [__dirname + '/../databases/migrations/*{.ts,.js}'],
//   logging: false,
// });

import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import databaseConfig from './database.config';

config({ path: `.env.${process.env.NODE_ENV ?? 'development'}` });

export default new DataSource(databaseConfig());
