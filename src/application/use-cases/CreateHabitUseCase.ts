/**
 * APPLICATION LAYER — Use Case
 *
 * CreateHabitUseCase orchestrates the creation of a new Habit aggregate,
 * persists it through the repository interface, and returns a DTO.
 *
 * Imports: domain (Habit, HabitId, HabitFrequency, Streak),
 *          application (DTO, mapper, repository interface).
 */

import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitFrequency } from '@/domain/value-objects/HabitFrequency';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { CreateHabitInputDTO, HabitDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export interface IIdGenerator {
  generate(): string;
}

// ─── Defaults ────────────────────────────────────────────────────────────────

const DEFAULT_COLOR = '#6366f1';
const DEFAULT_ICON = '⭐';

export class CreateHabitUseCase {
  constructor(
    private readonly habitRepository: IHabitRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateHabitInputDTO): Promise<HabitDTO> {
    const id = HabitId.of(this.idGenerator.generate());
    const now = new Date();

    // Resolve frequency — defaults to daily if not supplied.
    const frequencyType = dto.frequencyType ?? 'daily';
    const frequencyTarget = dto.frequencyTarget ?? 1;
    const frequency = HabitFrequency.of(frequencyType, frequencyTarget);

    const habit = Habit.create({
      id,
      userId: dto.userId,
      name: dto.name,
      description: dto.description ?? '',
      frequency,
      color: dto.color ?? DEFAULT_COLOR,
      icon: dto.icon ?? DEFAULT_ICON,
      reminderTime: dto.reminderTime,
      archivedAt: undefined,
      streak: Streak.zero(),
      completedDates: [],
      createdAt: now,
      updatedAt: now,
    });

    await this.habitRepository.create(habit);

    return HabitMapper.toDTO(habit);
  }
}
