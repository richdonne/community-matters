import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';

const root = resolve(import.meta.dirname, '..');
const envPath = resolve(root, '.env');
const examplePath = resolve(root, '.env.example');

if (!existsSync(envPath)) {
  if (!existsSync(examplePath)) {
    console.error('Missing .env and .env.example. Create .env with DATABASE_URL before running Prisma.');
    process.exit(1);
  }

  copyFileSync(examplePath, envPath);
  console.log('Created .env from .env.example (SQLite local dev defaults).');
}

loadEnv({ path: envPath });
