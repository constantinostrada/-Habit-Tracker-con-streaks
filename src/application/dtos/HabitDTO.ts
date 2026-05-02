/**
 * APPLICATION LAYER — DTOs
 *
 * Plain data transfer objects returned by use cases.
 * These are the only types that cross the application/interfaces boundary.
 * They contain NO domain types — just primitives and plain objects.
 *
 * Imports: nothing (primitive types only).
 */

export interface HabitDTO {
  id: string;
  name: string;
  description: string;
  frequency: 'daily' | 'weekly';
  streak: {
    current: number;
    longest: number;
  };
  completedDates: string[]; // ISO 8601 date strings
  createdAt: string;        // ISO 8601
  updatedAt: string;        // ISO 8601
}

export interface CreateHabitInputDTO {
  name: string;
  description?: string;
  frequency?: 'daily' | 'weekly';
}

export interface UpdateHabitInputDTO {
  id: string;
  name?: string;
  description?: string;
}

export interface CompleteHabitInputDTO {
  id: string;
  /** ISO 8601 date string, defaults to today if omitted. */
  date?: string;
}

export interface DeleteHabitInputDTO {
  id: string;
}

export interface GetHabitInputDTO {
  id: string;
}
