// configs/env-files.ts
export const envFiles = [
  `.env.${process.env.NODE_ENV ?? 'development'}`,
  '.env',
];
