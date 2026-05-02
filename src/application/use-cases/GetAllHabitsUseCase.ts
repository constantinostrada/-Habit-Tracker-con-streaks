/**
 * APPLICATION LAYER — Use Case
 *
 * ListHabitsUseCase retrieves all Habits for a given user and returns a DTO list.
 * Archived habits are excluded by default; pass includeArchived: true to include them.
 *
 * Imports: domain (repository interface), application (DTO, mapper).
 */

import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { HabitDTO, ListHabitsInputDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class GetAllHabitsUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: ListHabitsInputDTO): Promise<HabitDTO[]> {
    const habits = await this.habitRepository.findAllByUser(
      dto.userId,
      dto.includeArchived ?? false,
    );
    return HabitMapper.toDTOList(habits);
  }
}
