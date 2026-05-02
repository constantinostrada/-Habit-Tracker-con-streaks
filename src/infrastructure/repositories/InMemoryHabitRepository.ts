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
 * Imports: domain (Habit, HabitId, HabitFrequency, Streak, IHabitRepository).
 */

import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitFrequency } from '@/domain/value-objects/HabitFrequency';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

export class InMemoryHabitRepository implements IHabitRepository {
  private readonly store = new Map<string, SerializedHabit>();

  // ─── New spec methods ─────────────────────────────────────────────────────

  async findById(id: HabitId, userId?: string): Promise<Habit | null> {
    const raw = this.store.get(id.value);
    if (!raw) return null;
    if (userId !== undefined && raw.userId !== userId) return null;
    return deserialize(raw);
  }

  async findAllByUser(userId: string, includeArchived = false): Promise<Habit[]> {
    const results: Habit[] = [];
    for (const raw of this.store.values()) {
      if (raw.userId !== userId) continue;
      if (!includeArchived && raw.archivedAt !== null) continue;
      results.push(deserialize(raw));
    }
    return results;
  }

  async create(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, serialize(habit));
  }

  async update(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, serialize(habit));
  }

  async archive(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, serialize(habit));
  }

  // ─── Legacy / internal methods (used by CompleteHabitUseCase etc.) ────────

  async save(habit: Habit): Promise<void> {
    this.store.set(habit.id.value, serialize(habit));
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
  userId: string;
  name: string;
  description: string;
  frequencyType: 'daily' | 'weekly_count' | 'specific_days';
  frequencyTarget: number | number[];
  color: string;
  icon: string;
  reminderTime: string | null;
  archivedAt: string | null;   // ISO string or null
  streakCurrent: number;
  streakLongest: number;
  completedDates: string[];    // ISO strings
  createdAt: string;
  updatedAt: string;
}

function serialize(habit: Habit): SerializedHabit {
  return {
    id: habit.id.value,
    userId: habit.userId,
    name: habit.name,
    description: habit.description,
    frequencyType: habit.frequency.type,
    frequencyTarget: habit.frequency.target,
    color: habit.color,
    icon: habit.icon,
    reminderTime: habit.reminderTime ?? null,
    archivedAt: habit.archivedAt ? habit.archivedAt.toISOString() : null,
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
    userId: raw.userId,
    name: raw.name,
    description: raw.description,
    frequency: HabitFrequency.of(raw.frequencyType, raw.frequencyTarget),
    color: raw.color,
    icon: raw.icon,
    reminderTime: raw.reminderTime ?? undefined,
    archivedAt: raw.archivedAt ? new Date(raw.archivedAt) : undefined,
    streak: Streak.of(raw.streakCurrent, raw.streakLongest),
    completedDates: raw.completedDates.map((s) => new Date(s)),
    createdAt: new Date(raw.createdAt),
    updatedAt: new Date(raw.updatedAt),
  });
}
