import { PrismaClient } from "@prisma/client";

// Reuse one client while the dev server hot reloads.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const db = (globalForPrisma.prisma ??= new PrismaClient());
