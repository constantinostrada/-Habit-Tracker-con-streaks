/**
 * APPLICATION LAYER — Public Barrel
 *
 * Re-exports all use cases, DTOs, mappers, and exceptions.
 */

// Use Cases
export { ArchiveHabitUseCase } from '@/application/use-cases/ArchiveHabitUseCase';
export { CompleteHabitUseCase } from '@/application/use-cases/CompleteHabitUseCase';
export { CreateHabitUseCase } from '@/application/use-cases/CreateHabitUseCase';
export type { IIdGenerator } from '@/application/use-cases/CreateHabitUseCase';
export { DeleteHabitUseCase } from '@/application/use-cases/DeleteHabitUseCase';
export { GetAllHabitsUseCase } from '@/application/use-cases/GetAllHabitsUseCase';
export { GetHabitByIdUseCase } from '@/application/use-cases/GetHabitByIdUseCase';
export { UpdateHabitUseCase } from '@/application/use-cases/UpdateHabitUseCase';

// DTOs
export type {
  ArchiveHabitInputDTO,
  CompleteHabitInputDTO,
  CreateHabitInputDTO,
  DeleteHabitInputDTO,
  GetHabitInputDTO,
  HabitDTO,
  ListHabitsInputDTO,
  UpdateHabitInputDTO,
} from '@/application/dtos/HabitDTO';

// Mappers
export { HabitMapper } from '@/application/mappers/HabitMapper';

// Exceptions
export {
  ApplicationException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';
