/**
 * INFRASTRUCTURE LAYER — Repository Implementation (Prisma)
 *
 * PrismaCheckInRepository fulfils ICheckInRepository using Prisma ORM.
 *
 * ── Prisma schema to add (schema.prisma) ─────────────────────────────────────
 *
 *   model CheckIn {
 *     id        String   @id @default(uuid())
 *     habitId   String
 *     date      DateTime // stored as midnight UTC
 *     notes     String?
 *     createdAt DateTime @default(now())
 *
 *     habit     Habit    @relation(fields: [habitId], references: [id], onDelete: Cascade)
 *
 *     @@unique([habitId, date])  // database-level idempotency constraint
 *   }
 *
 * The UNIQUE constraint on (habitId, date) is the database-level guarantee that
 * prevents duplicate check-ins even under concurrent requests. The application
 * layer also checks idempotency (see CreateCheckInUseCase) so that concurrent
 * race conditions are handled gracefully without relying on catching DB errors.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Once @prisma/client is installed and `npx prisma generate` has been run,
 * replace the InMemoryCheckInRepository binding in container.ts with:
 *
 *   import { PrismaClient } from '@prisma/client';
 *   import { PrismaCheckInRepository } from './repositories/PrismaCheckInRepository';
 *   const prisma = new PrismaClient();
 *   const checkInRepository = new PrismaCheckInRepository(prisma);
 *
 * Imports: domain (CheckIn, ICheckInRepository).
 * Note: PrismaClient is injected at runtime to avoid a hard compile-time
 * dependency before @prisma/client is added to the project.
 */

import { CheckIn } from '@/domain/entities/CheckIn';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';

// ─── Minimal structural interface for the Prisma client ───────────────────────
// This avoids importing @prisma/client directly, which is not yet installed.
// Replace with `import { PrismaClient } from '@prisma/client'` once available.

interface CheckInWhereUniqueInput {
  habitId_date: { habitId: string; date: Date };
}

interface CheckInCreateInput {
  id: string;
  habitId: string;
  date: Date;
  notes: string | null;
  createdAt: Date;
}

interface CheckInFindManyArgs {
  where: {
    habitId: string;
    date: { gte: Date; lte: Date };
  };
  orderBy: { date: 'asc' | 'desc' };
}

interface PrismaCheckInRow {
  id: string;
  habitId: string;
  date: Date;
  notes: string | null;
  createdAt: Date;
}

interface PrismaCheckInDelegate {
  findUnique(args: { where: CheckInWhereUniqueInput }): Promise<PrismaCheckInRow | null>;
  findMany(args: CheckInFindManyArgs): Promise<PrismaCheckInRow[]>;
  create(args: { data: CheckInCreateInput }): Promise<PrismaCheckInRow>;
  deleteMany(args: { where: { id: string } }): Promise<unknown>;
}

export interface PrismaClientLike {
  checkIn: PrismaCheckInDelegate;
}

// ─── Repository ───────────────────────────────────────────────────────────────

export class PrismaCheckInRepository implements ICheckInRepository {
  constructor(private readonly prisma: PrismaClientLike) {}

  async findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null> {
    const row = await this.prisma.checkIn.findUnique({
      where: { habitId_date: { habitId, date } },
    });
    return row ? toDomain(row) : null;
  }

  async findByHabitInRange(
    habitId: string,
    fromDate: Date,
    toDate: Date,
  ): Promise<CheckIn[]> {
    const rows = await this.prisma.checkIn.findMany({
      where: {
        habitId,
        date: { gte: fromDate, lte: toDate },
      },
      orderBy: { date: 'asc' },
    });
    return rows.map(toDomain);
  }

  async create(checkIn: CheckIn): Promise<void> {
    await this.prisma.checkIn.create({
      data: {
        id: checkIn.id,
        habitId: checkIn.habitId,
        date: checkIn.date,
        notes: checkIn.notes ?? null,
        createdAt: checkIn.createdAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.checkIn.deleteMany({ where: { id } });
  }
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function toDomain(row: PrismaCheckInRow): CheckIn {
  return CheckIn.create({
    id: row.id,
    habitId: row.habitId,
    date: row.date,
    notes: row.notes ?? undefined,
    createdAt: row.createdAt,
  });
}
