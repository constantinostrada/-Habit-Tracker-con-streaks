/**
 * INFRASTRUCTURE LAYER — Repository Implementation
 *
 * InMemoryHabitRepository fulfils IHabitRepository using a plain in-process Map.
 * This implementation is ideal for development, testing, and demos.
 * Swap it for a real DB implementation by changing the binding in container.ts.
 *
 * Rules:
 *  - No business logic here — only storage & retrieval mechanics.
 *  - All domain exceptions that escape this class are re-thrown as-is.
 *  - Deep-clone stored entities to prevent external mutation of the store.
 *
 * Imports: domain (Habit, HabitId, IHabitRepository).
 */

import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

export class InMemoryHabitRepository implements IHabitRepository {
  private readonly store = new Map<string, SerializedHabit>();

  async save(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, serialize(habit));
  }

  async findById(id: HabitId): Promise<Habit | null> {
    const raw = this.store.get(id.value);
    if (!raw) return null;
    return deserialize(raw);
  }

  async findAll(): Promise<Habit[]> {
    return Array.from(this.store.values()).map(deserialize);
  }

  async delete(id: HabitId): Promise<void> {
    this.store.delete(id.value);
  }
}

// ─── Internal serialization (keeps domain types out of the store) ─────────────

interface SerializedHabit {
  id: string;
  name: string;
  description: string;
  frequency: 'daily' | 'weekly';
  streakCurrent: number;
  streakLongest: number;
  completedDates: string[]; // ISO strings
  createdAt: string;
  updatedAt: string;
}

function serialize(habit: Habit): SerializedHabit {
  return {
    id: habit.id.value,
    name: habit.name,
    description: habit.description,
    frequency: habit.frequency,
    streakCurrent: habit.streak.current,
    streakLongest: habit.streak.longest,
    completedDates: habit.completedDates.map((d) => d.toISOString()),
    createdAt: habit.createdAt.toISOString(),
    updatedAt: habit.updatedAt.toISOString(),
  };
}

function deserialize(raw: SerializedHabit): Habit {
  return Habit.create({
    id: HabitId.of(raw.id),
    name: raw.name,
    description: raw.description,
    frequency: raw.frequency,
    streak: Streak.of(raw.streakCurrent, raw.streakLongest),
    completedDates: raw.completedDates.map((s) => new Date(s)),
    createdAt: new Date(raw.createdAt),
    updatedAt: new Date(raw.updatedAt),
  });
}
