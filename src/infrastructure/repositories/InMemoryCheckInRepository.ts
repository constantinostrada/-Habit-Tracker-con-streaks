/**
 * INFRASTRUCTURE LAYER — Repository Implementation
 *
 * InMemoryCheckInRepository fulfils ICheckInRepository using a plain in-process Map.
 * The composite key is `${habitId}::${date.toISOString()}` — since dates are always
 * midnight-UTC normalised, this key is unique per (habitId, calendar-day).
 *
 * This implementation is ideal for development, testing, and demos.
 * Swap it for PrismaCheckInRepository by changing the binding in container.ts.
 *
 * Rules:
 *  - No business logic here — only storage & retrieval mechanics.
 *  - Deep-clone stored entities to prevent external mutation of the store.
 *
 * Imports: domain (CheckIn, ICheckInRepository).
 */

import { CheckIn } from '@/domain/entities/CheckIn';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';

export class InMemoryCheckInRepository implements ICheckInRepository {
  private readonly store = new Map<string, SerializedCheckIn>();

  async findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null> {
    const key = buildKey(habitId, date);
    const raw = this.store.get(key);
    return raw ? deserialize(raw) : null;
  }

  async findByHabitInRange(
    habitId: string,
    fromDate: Date,
    toDate: Date,
  ): Promise<CheckIn[]> {
    const results: CheckIn[] = [];
    for (const raw of this.store.values()) {
      if (raw.habitId !== habitId) continue;
      const d = new Date(raw.date);
      if (d >= fromDate && d <= toDate) {
        results.push(deserialize(raw));
      }
    }
    // Return in chronological order.
    results.sort((a, b) => a.date.getTime() - b.date.getTime());
    return results;
  }

  async create(checkIn: CheckIn): Promise<void> {
    const key = buildKey(checkIn.habitId, checkIn.date);
    this.store.set(key, serialize(checkIn));
  }

  async delete(id: string): Promise<void> {
    for (const [key, raw] of this.store.entries()) {
      if (raw.id === id) {
        this.store.delete(key);
        return;
      }
    }
  }
}

// ─── Internal serialization ───────────────────────────────────────────────────

interface SerializedCheckIn {
  id: string;
  habitId: string;
  date: string; // ISO string (always midnight UTC)
  notes?: string;
  createdAt: string;
}

function buildKey(habitId: string, date: Date): string {
  return `${habitId}::${date.toISOString()}`;
}

function serialize(checkIn: CheckIn): SerializedCheckIn {
  return {
    id: checkIn.id,
    habitId: checkIn.habitId,
    date: checkIn.date.toISOString(),
    notes: checkIn.notes,
    createdAt: checkIn.createdAt.toISOString(),
  };
}

function deserialize(raw: SerializedCheckIn): CheckIn {
  return CheckIn.create({
    id: raw.id,
    habitId: raw.habitId,
    date: new Date(raw.date),
    notes: raw.notes,
    createdAt: new Date(raw.createdAt),
  });
}
