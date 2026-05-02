/**
 * INFRASTRUCTURE LAYER — Public Barrel
 *
 * Exposes concrete implementations and the DI container factories.
 * Only the interfaces layer (and Next.js entry points) should import from here.
 */

export { InMemoryHabitRepository } from '@/infrastructure/repositories/InMemoryHabitRepository';
export { UuidGenerator } from '@/infrastructure/id/UuidGenerator';

export {
  makeArchiveHabitUseCase,
  makeCompleteHabitUseCase,
  makeCreateHabitUseCase,
  makeDeleteHabitUseCase,
  makeGetAllHabitsUseCase,
  makeGetHabitByIdUseCase,
  makeUpdateHabitUseCase,
} from '@/infrastructure/container';
