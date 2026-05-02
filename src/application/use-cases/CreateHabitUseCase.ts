/**
 * APPLICATION LAYER — Use Case
 *
 * CreateHabitUseCase orchestrates the creation of a new Habit aggregate,
 * persists it through the repository interface, and returns a DTO.
 *
 * Imports: domain (Habit, HabitId, Streak), application (DTO, mapper, repository interface).
 */

import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { CreateHabitInputDTO, HabitDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export interface IIdGenerator {
  generate(): string;
}

export class CreateHabitUseCase {
  constructor(
    private readonly habitRepository: IHabitRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateHabitInputDTO): Promise<HabitDTO> {
    const id = HabitId.of(this.idGenerator.generate());
    const now = new Date();

    const habit = Habit.create({
      id,
      name: dto.name,
      description: dto.description ?? '',
      frequency: dto.frequency ?? 'daily',
      streak: Streak.zero(),
      completedDates: [],
      createdAt: now,
      updatedAt: now,
    });

    await this.habitRepository.save(habit);

    return HabitMapper.toDTO(habit);
  }
}
