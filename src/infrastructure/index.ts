/**
 * INFRASTRUCTURE LAYER — Public Barrel
 *
 * Exposes concrete implementations and the DI container factories.
 * Only the interfaces layer (and Next.js entry points) should import from here.
 */

export { InMemoryHabitRepository } from '@/infrastructure/repositories/InMemoryHabitRepository';
export { InMemoryCheckInRepository } from '@/infrastructure/repositories/InMemoryCheckInRepository';
// PrismaCheckInRepository is available at @/infrastructure/repositories/PrismaCheckInRepository
// but is not re-exported here to avoid requiring @prisma/client at compile time
// until Prisma is added to the project dependencies.
export { UuidGenerator } from '@/infrastructure/id/UuidGenerator';

export {
  makeCompleteHabitUseCase,
  makeCreateHabitUseCase,
  makeCreateCheckInUseCase,
  makeDeleteCheckInUseCase,
  makeDeleteHabitUseCase,
  makeGetAllHabitsUseCase,
  makeGetHabitByIdUseCase,
  makeListCheckInsUseCase,
  makeUpdateHabitUseCase,
} from '@/infrastructure/container';
