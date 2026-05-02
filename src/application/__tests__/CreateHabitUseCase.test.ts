/**
 * APPLICATION LAYER — Unit Tests: CreateHabitUseCase
 *
 * Uses a stub in-memory repository and a deterministic ID generator.
 */

import { CreateHabitUseCase } from '@/application/use-cases/CreateHabitUseCase';
import type { IIdGenerator } from '@/application/use-cases/CreateHabitUseCase';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import type { Habit } from '@/domain/entities/Habit';
import type { HabitId } from '@/domain/value-objects/HabitId';
import { DomainException } from '@/domain/exceptions/DomainException';

class StubIdGenerator implements IIdGenerator {
  generate(): string {
    return 'test-id-001';
  }
}

class StubHabitRepository implements IHabitRepository {
  public saved: Habit[] = [];

  async save(habit: Habit): Promise<void> {
    this.saved.push(habit);
  }
  async findById(_id: HabitId): Promise<Habit | null> {
    return null;
  }
  async findAll(): Promise<Habit[]> {
    return this.saved;
  }
  async delete(_id: HabitId): Promise<void> {
    // no-op
  }
}

describe('CreateHabitUseCase', () => {
  let repository: StubHabitRepository;
  let useCase: CreateHabitUseCase;

  beforeEach(() => {
    repository = new StubHabitRepository();
    useCase = new CreateHabitUseCase(repository, new StubIdGenerator());
  });

  it('returns a DTO with the correct name and defaults', async () => {
    const result = await useCase.execute({ name: 'Read every day' });

    expect(result.id).toBe('test-id-001');
    expect(result.name).toBe('Read every day');
    expect(result.description).toBe('');
    expect(result.frequency).toBe('daily');
    expect(result.streak.current).toBe(0);
    expect(result.streak.longest).toBe(0);
    expect(result.completedDates).toHaveLength(0);
  });

  it('persists the habit to the repository', async () => {
    await useCase.execute({ name: 'Hydrate' });
    expect(repository.saved).toHaveLength(1);
    expect(repository.saved[0].name).toBe('Hydrate');
  });

  it('uses provided description and frequency', async () => {
    const result = await useCase.execute({
      name: 'Weekly review',
      description: 'Review goals on Sunday',
      frequency: 'weekly',
    });
    expect(result.description).toBe('Review goals on Sunday');
    expect(result.frequency).toBe('weekly');
  });

  it('propagates DomainException when name is empty', async () => {
    await expect(useCase.execute({ name: '' })).rejects.toThrow(DomainException);
  });
});
