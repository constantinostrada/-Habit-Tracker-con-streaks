/**
 * APPLICATION LAYER — Use Case
 *
 * GetAllHabitsUseCase retrieves every stored Habit and returns DTO list.
 *
 * Imports: domain (repository interface), application (DTO, mapper).
 */

import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { HabitDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class GetAllHabitsUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(): Promise<HabitDTO[]> {
    const habits = await this.habitRepository.findAll();
    return HabitMapper.toDTOList(habits);
  }
}
