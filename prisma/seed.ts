import 'dotenv/config';
import bcrypt from 'bcrypt';
import { Role } from '../server/src/generated/prisma/client.js';
import { createPrismaClient } from '../server/src/lib/create-prisma-client.js';

const prisma = createPrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? 'admin@community-matters.local';
  const password = process.env.ADMIN_PASSWORD ?? 'ChangeMe123!';
  const name = process.env.ADMIN_NAME ?? 'Admin';

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {
      name,
      role: Role.ADMIN,
      passwordHash,
    },
    create: {
      email,
      name,
      role: Role.ADMIN,
      passwordHash,
    },
  });

  console.log(`Seeded admin user: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
