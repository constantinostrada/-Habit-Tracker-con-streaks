/**
 * DOMAIN LAYER — Public Barrel
 *
 * Re-exports the domain's public surface.
 * Infrastructure and application layers import from here.
 */

export { Habit } from '@/domain/entities/Habit';
export type { Frequency, HabitProps } from '@/domain/entities/Habit';

export { CheckIn } from '@/domain/entities/CheckIn';
export type { CheckInProps } from '@/domain/entities/CheckIn';

export { HabitId } from '@/domain/value-objects/HabitId';
export { Streak } from '@/domain/value-objects/Streak';

export type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
export type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';

export { StreakCalculatorService } from '@/domain/services/StreakCalculatorService';

export { DomainException } from '@/domain/exceptions/DomainException';
