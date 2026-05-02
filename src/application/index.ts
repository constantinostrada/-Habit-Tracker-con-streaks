/**
 * APPLICATION LAYER — Public Barrel
 *
 * Re-exports all use cases, DTOs, mappers, and exceptions.
 */

// Use Cases — Habit
export { CompleteHabitUseCase } from '@/application/use-cases/CompleteHabitUseCase';
export { CreateHabitUseCase } from '@/application/use-cases/CreateHabitUseCase';
export type { IIdGenerator } from '@/application/use-cases/CreateHabitUseCase';
export { DeleteHabitUseCase } from '@/application/use-cases/DeleteHabitUseCase';
export { GetAllHabitsUseCase } from '@/application/use-cases/GetAllHabitsUseCase';
export { GetHabitByIdUseCase } from '@/application/use-cases/GetHabitByIdUseCase';
export { UpdateHabitUseCase } from '@/application/use-cases/UpdateHabitUseCase';

// Use Cases — CheckIn
export { CreateCheckInUseCase } from '@/application/use-cases/CreateCheckInUseCase';
export { DeleteCheckInUseCase } from '@/application/use-cases/DeleteCheckInUseCase';
export { ListCheckInsUseCase } from '@/application/use-cases/ListCheckInsUseCase';

// DTOs — Habit
export type {
  CompleteHabitInputDTO,
  CreateHabitInputDTO,
  DeleteHabitInputDTO,
  GetHabitInputDTO,
  HabitDTO,
  UpdateHabitInputDTO,
} from '@/application/dtos/HabitDTO';

// DTOs — CheckIn
export type {
  CheckInDTO,
  CreateCheckInInputDTO,
  DeleteCheckInInputDTO,
  ListCheckInsInputDTO,
} from '@/application/dtos/CheckInDTO';

// Mappers
export { HabitMapper } from '@/application/mappers/HabitMapper';
export { CheckInMapper } from '@/application/mappers/CheckInMapper';

// Exceptions
export {
  ApplicationException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';
