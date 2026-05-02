/**
 * INFRASTRUCTURE LAYER — Dependency Injection Container
 *
 * This is the composition root of the application.
 * It wires concrete infrastructure implementations to application use cases.
 *
 * Swap any implementation (e.g. InMemoryHabitRepository → PostgresHabitRepository)
 * here WITHOUT touching domain or application code.
 *
 * The singleton pattern prevents re-creating the store on every request in dev,
 * taking advantage of Next.js module caching between hot-reloads.
 *
 * Imports: infrastructure implementations, application use cases.
 */

import { InMemoryHabitRepository } from '@/infrastructure/repositories/InMemoryHabitRepository';
import { InMemoryCheckInRepository } from '@/infrastructure/repositories/InMemoryCheckInRepository';
import { UuidGenerator } from '@/infrastructure/id/UuidGenerator';

import { CompleteHabitUseCase } from '@/application/use-cases/CompleteHabitUseCase';
import { CreateHabitUseCase } from '@/application/use-cases/CreateHabitUseCase';
import { DeleteHabitUseCase } from '@/application/use-cases/DeleteHabitUseCase';
import { GetAllHabitsUseCase } from '@/application/use-cases/GetAllHabitsUseCase';
import { GetHabitByIdUseCase } from '@/application/use-cases/GetHabitByIdUseCase';
import { UpdateHabitUseCase } from '@/application/use-cases/UpdateHabitUseCase';
import { CreateCheckInUseCase } from '@/application/use-cases/CreateCheckInUseCase';
import { DeleteCheckInUseCase } from '@/application/use-cases/DeleteCheckInUseCase';
import { ListCheckInsUseCase } from '@/application/use-cases/ListCheckInsUseCase';

// ─── Singleton infrastructure instances ───────────────────────────────────────
// In a real app these would be replaced with DB-backed implementations.

const habitRepository = new InMemoryHabitRepository();
const checkInRepository = new InMemoryCheckInRepository();
const idGenerator = new UuidGenerator();

// ─── Use case factories ───────────────────────────────────────────────────────

export function makeCreateHabitUseCase(): CreateHabitUseCase {
  return new CreateHabitUseCase(habitRepository, idGenerator);
}

export function makeGetAllHabitsUseCase(): GetAllHabitsUseCase {
  return new GetAllHabitsUseCase(habitRepository);
}

export function makeGetHabitByIdUseCase(): GetHabitByIdUseCase {
  return new GetHabitByIdUseCase(habitRepository);
}

export function makeCompleteHabitUseCase(): CompleteHabitUseCase {
  return new CompleteHabitUseCase(habitRepository);
}

export function makeUpdateHabitUseCase(): UpdateHabitUseCase {
  return new UpdateHabitUseCase(habitRepository);
}

export function makeDeleteHabitUseCase(): DeleteHabitUseCase {
  return new DeleteHabitUseCase(habitRepository);
}

export function makeCreateCheckInUseCase(): CreateCheckInUseCase {
  return new CreateCheckInUseCase(checkInRepository, habitRepository, idGenerator);
}

export function makeDeleteCheckInUseCase(): DeleteCheckInUseCase {
  return new DeleteCheckInUseCase(checkInRepository, habitRepository);
}

export function makeListCheckInsUseCase(): ListCheckInsUseCase {
  return new ListCheckInsUseCase(checkInRepository, habitRepository);
}
