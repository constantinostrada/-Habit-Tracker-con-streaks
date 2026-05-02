/**
 * DOMAIN LAYER — Public Barrel
 *
 * Re-exports the domain's public surface.
 * Infrastructure and application layers import from here.
 */

export { Habit } from '@/domain/entities/Habit';
export type { Frequency, HabitProps } from '@/domain/entities/Habit';

export { HabitId } from '@/domain/value-objects/HabitId';
export { Streak } from '@/domain/value-objects/Streak';

export type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

export { StreakCalculatorService } from '@/domain/services/StreakCalculatorService';

export { DomainException } from '@/domain/exceptions/DomainException';
