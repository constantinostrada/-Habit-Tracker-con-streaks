/**
 * APPLICATION LAYER — Unit Tests: CompleteHabitUseCase
 */

import { CompleteHabitUseCase } from '@/application/use-cases/CompleteHabitUseCase';
import { NotFoundException } from '@/application/exceptions/ApplicationException';
import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

function makeHabit(id = 'h-1', completedDates: Date[] = []): Habit {
  const now = new Date('2024-01-01T10:00:00Z');
  return Habit.create({
    id: HabitId.of(id),
    name: 'Exercise',
    description: '',
    frequency: 'daily',
    streak: Streak.zero(),
    completedDates,
    createdAt: now,
    updatedAt: now,
  });
}

class StubHabitRepository implements IHabitRepository {
  private habits: Map<string, Habit> = new Map();

  seed(habit: Habit): void {
    this.habits.set(habit.id.value, habit);
  }

  async save(habit: Habit): Promise<void> {
    this.habits.set(habit.id.value, habit);
  }
  async findById(id: HabitId): Promise<Habit | null> {
    return this.habits.get(id.value) ?? null;
  }
  async findAll(): Promise<Habit[]> {
    return Array.from(this.habits.values());
  }
  async delete(id: HabitId): Promise<void> {
    this.habits.delete(id.value);
  }
}

describe('CompleteHabitUseCase', () => {
  let repository: StubHabitRepository;
  let useCase: CompleteHabitUseCase;

  beforeEach(() => {
    repository = new StubHabitRepository();
    useCase = new CompleteHabitUseCase(repository);
  });

  it('throws NotFoundException for unknown habit id', async () => {
    await expect(useCase.execute({ id: 'non-existent' })).rejects.toThrow(NotFoundException);
  });

  it('marks the habit as completed and returns updated DTO', async () => {
    const habit = makeHabit('h-1');
    repository.seed(habit);

    const result = await useCase.execute({ id: 'h-1', date: '2024-07-10' });

    expect(result.completedDates).toHaveLength(1);
    expect(result.completedDates[0]).toContain('2024-07-10');
  });

  it('recalculates streak after completion', async () => {
    // Pre-seed with a day-before completion to build up a streak
    const yesterday = new Date('2024-07-09T10:00:00Z');
    const habit = makeHabit('h-1', [yesterday]);
    habit.applyStreak(Streak.of(1, 1));
    repository.seed(habit);

    const today = new Date('2024-07-10');
    const result = await useCase.execute({ id: 'h-1', date: today.toISOString() });

    expect(result.streak.current).toBe(2);
    expect(result.streak.longest).toBe(2);
  });

  it('throws DomainException on duplicate completion for same day', async () => {
    const habit = makeHabit('h-1', [new Date('2024-07-10T08:00:00Z')]);
    repository.seed(habit);

    await expect(
      useCase.execute({ id: 'h-1', date: '2024-07-10T20:00:00Z' }),
    ).rejects.toThrow();
  });
});
