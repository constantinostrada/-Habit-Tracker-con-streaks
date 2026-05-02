/**
 * APPLICATION LAYER — DTOs
 *
 * Plain data transfer objects returned by use cases.
 * These are the only types that cross the application/interfaces boundary.
 * They contain NO domain types — just primitives and plain objects.
 *
 * Imports: nothing (primitive types only).
 */

// ─── Output ───────────────────────────────────────────────────────────────────

export interface HabitDTO {
  id: string;
  userId: string;
  name: string;
  description: string;
  frequencyType: 'daily' | 'weekly_count' | 'specific_days';
  frequencyTarget: number | number[];
  color: string;
  icon: string;
  reminderTime?: string;    // "HH:MM" 24-hour, e.g. "07:30"
  archivedAt?: string;      // ISO 8601, present only when archived
  streak: {
    current: number;
    longest: number;
  };
  completedDates: string[]; // ISO 8601 date strings
  createdAt: string;        // ISO 8601
  updatedAt: string;        // ISO 8601
}

// ─── Input ────────────────────────────────────────────────────────────────────

export interface CreateHabitInputDTO {
  userId: string;
  name: string;
  description?: string;
  frequencyType?: 'daily' | 'weekly_count' | 'specific_days';
  frequencyTarget?: number | number[];
  color?: string;
  icon?: string;
  reminderTime?: string;
}

export interface UpdateHabitInputDTO {
  id: string;
  userId: string;
  name?: string;
  description?: string;
  frequencyType?: 'daily' | 'weekly_count' | 'specific_days';
  frequencyTarget?: number | number[];
  color?: string;
  icon?: string;
  reminderTime?: string | null; // null explicitly clears the reminder
}

export interface ArchiveHabitInputDTO {
  id: string;
  userId: string;
}

export interface CompleteHabitInputDTO {
  id: string;
  userId: string;
  /** ISO 8601 date string, defaults to today if omitted. */
  date?: string;
}

export interface DeleteHabitInputDTO {
  id: string;
  userId: string;
}

export interface GetHabitInputDTO {
  id: string;
  userId: string;
}

export interface ListHabitsInputDTO {
  userId: string;
  includeArchived?: boolean;
}
