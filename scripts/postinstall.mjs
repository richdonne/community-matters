import { spawnSync } from 'node:child_process';

const env = {
  ...process.env,
  NODE_OPTIONS: [process.env.NODE_OPTIONS, '--use-system-ca'].filter(Boolean).join(' '),
};

const result = spawnSync('node', ['scripts/prisma-generate.mjs'], {
  stdio: 'inherit',
  shell: true,
  env,
});

process.exit(result.status ?? 1);
