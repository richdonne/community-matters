import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

const databaseUrl = process.env.DATABASE_URL ?? '';
const useMysql = databaseUrl.startsWith('mysql');

export default defineConfig({
  schema: useMysql ? 'prisma/mysql/schema.prisma' : 'prisma/schema.prisma',
  migrations: {
    path: useMysql ? 'prisma/mysql/migrations' : 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
