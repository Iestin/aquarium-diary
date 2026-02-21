import { PrismaClient } from '@prisma/client';

/**
 * Singleton PrismaClient instance.
 *
 * In development, Next.js hot-reload clears module cache on every file save,
 * which would create a new PrismaClient on each reload and exhaust the
 * SQLite connection limit. Storing the instance on `globalThis` (which
 * survives hot-reload) prevents this. The same guard also prevents
 * connection exhaustion in serverless environments where the module may be
 * evaluated multiple times within the same process.
 */
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

globalForPrisma.prisma = prisma;
