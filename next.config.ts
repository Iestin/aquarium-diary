import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export default {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/tank',
        permanent: true,
      },
    ];
  }
}