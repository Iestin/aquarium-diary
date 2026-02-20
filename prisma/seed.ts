import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  //... you fill this part with the seed data
}
main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());