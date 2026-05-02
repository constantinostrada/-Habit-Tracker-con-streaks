/**
 * APPLICATION LAYER — Use Case
 *
 * CompleteHabitUseCase marks a Habit as completed on a given date,
 * recalculates the streak via the domain service, and persists the result.
 *
 * Imports: domain (HabitId, HabitNotFoundException, StreakCalculatorService,
 *          repository interface), application (DTO, mapper).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitNotFoundException } from '@/domain/exceptions/HabitNotFoundException';
import { StreakCalculatorService } from '@/domain/services/StreakCalculatorService';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { CompleteHabitInputDTO, HabitDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class CompleteHabitUseCase {
  private readonly streakCalculator = new StreakCalculatorService();

  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: CompleteHabitInputDTO): Promise<HabitDTO> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.id, dto.userId);
    }

    const completionDate = dto.date ? new Date(dto.date) : new Date();

    // The Habit entity itself guards against duplicate completions.
    habit.markCompleted(completionDate);

    // Recalculate streak using all completion dates including the new one.
    const newStreak = this.streakCalculator.calculate(habit.completedDates, new Date());
    habit.applyStreak(newStreak);

    await this.habitRepository.save(habit);

    return HabitMapper.toDTO(habit);
  }
}
