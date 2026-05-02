/**
 * DOMAIN LAYER — Repository Interface
 *
 * IHabitRepository describes the persistence contract for Habit aggregates.
 * The domain owns this interface; infrastructure provides the concrete implementation.
 *
 * Rules:
 *  - Methods accept/return domain types only (Habit, HabitId).
 *  - No ORM types, SQL, or driver-specific types appear here.
 *  - Methods are async to allow any async implementation.
 *
 * Imports: domain types only.
 */

import type { Habit } from '@/domain/entities/Habit';
import type { HabitId } from '@/domain/value-objects/HabitId';

export interface IHabitRepository {
  /** Persist a new or existing Habit aggregate. */
  save(habit: Habit): Promise<void>;

  /** Find a single Habit by its identity. Returns null when not found. */
  findById(id: HabitId): Promise<Habit | null>;

  /** Return all Habits in the store. */
  findAll(): Promise<Habit[]>;

  /** Remove a Habit from the store. Resolves silently if not found. */
  delete(id: HabitId): Promise<void>;
}
