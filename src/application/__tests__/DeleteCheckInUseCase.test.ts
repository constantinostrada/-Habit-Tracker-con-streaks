/**
 * APPLICATION LAYER — Unit Tests: DeleteCheckInUseCase
 */

import { DeleteCheckInUseCase } from '@/application/use-cases/DeleteCheckInUseCase';
import { CheckIn } from '@/domain/entities/CheckIn';
import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';
import { DomainException } from '@/domain/exceptions/DomainException';
import {
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';

// ─── Stubs ────────────────────────────────────────────────────────────────────

class StubHabitRepository implements IHabitRepository {
  private habits = new Map<string, Habit>();
  seed(habit: Habit): void { this.habits.set(habit.id.value, habit); }
  async save(habit: Habit): Promise<void> { this.habits.set(habit.id.value, habit); }
  async findById(id: HabitId): Promise<Habit | null> { return this.habits.get(id.value) ?? null; }
  async findAll(): Promise<Habit[]> { return Array.from(this.habits.values()); }
  async delete(id: HabitId): Promise<void> { this.habits.delete(id.value); }
}

class StubCheckInRepository implements ICheckInRepository {
  private store = new Map<string, CheckIn>();

  seed(checkIn: CheckIn): void {
    const key = `${checkIn.habitId}::${checkIn.date.toISOString()}`;
    this.store.set(key, checkIn);
  }

  async findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null> {
    const key = `${habitId}::${date.toISOString()}`;
    return this.store.get(key) ?? null;
  }
  async findByHabitInRange(_habitId: string, _from: Date, _to: Date): Promise<CheckIn[]> {
    return [];
  }
  async create(checkIn: CheckIn): Promise<void> {
    const key = `${checkIn.habitId}::${checkIn.date.toISOString()}`;
    this.store.set(key, checkIn);
  }
  async delete(id: string): Promise<void> {
    for (const [k, v] of this.store.entries()) {
      if (v.id === id) { this.store.delete(k); return; }
    }
  }

  size(): number { return this.store.size; }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeHabit(id = 'h-1', overrides: Record<string, unknown> = {}): Habit {
  const habit = Habit.create({
    id: HabitId.of(id),
    name: 'Exercise',
    description: '',
    frequency: 'daily',
    streak: Streak.zero(),
    completedDates: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  Object.assign(habit as unknown as Record<string, unknown>, overrides);
  return habit;
}

function makeCheckIn(id: string, habitId: string, dateStr: string): CheckIn {
  return CheckIn.create({
    id,
    habitId,
    date: CheckIn.parseDateString(dateStr),
    createdAt: new Date(),
  });
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DeleteCheckInUseCase', () => {
  let habitRepo: StubHabitRepository;
  let checkInRepo: StubCheckInRepository;
  let useCase: DeleteCheckInUseCase;

  beforeEach(() => {
    habitRepo = new StubHabitRepository();
    checkInRepo = new StubCheckInRepository();
    useCase = new DeleteCheckInUseCase(checkInRepo, habitRepo);
  });

  it('throws NotFoundException when habit does not exist', async () => {
    await expect(
      useCase.execute({ habitId: 'h-999', date: '2024-07-10', userId: 'u-1' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('deletes an existing checkIn', async () => {
    habitRepo.seed(makeHabit('h-1'));
    checkInRepo.seed(makeCheckIn('ci-1', 'h-1', '2024-07-10'));

    await useCase.execute({ habitId: 'h-1', date: '2024-07-10', userId: 'u-1' });

    expect(checkInRepo.size()).toBe(0);
  });

  it('resolves silently when no checkIn exists for that date (idempotent)', async () => {
    habitRepo.seed(makeHabit('h-1'));

    await expect(
      useCase.execute({ habitId: 'h-1', date: '2024-07-10', userId: 'u-1' }),
    ).resolves.toBeUndefined();
  });

  it('throws DomainException for invalid date format', async () => {
    habitRepo.seed(makeHabit('h-1'));

    await expect(
      useCase.execute({ habitId: 'h-1', date: 'invalid-date', userId: 'u-1' }),
    ).rejects.toThrow(DomainException);
  });

  it('throws ForbiddenException when userId does not match habit owner', async () => {
    habitRepo.seed(makeHabit('h-1', { userId: 'owner-1' }));
    checkInRepo.seed(makeCheckIn('ci-1', 'h-1', '2024-07-10'));

    await expect(
      useCase.execute({ habitId: 'h-1', date: '2024-07-10', userId: 'intruder-99' }),
    ).rejects.toThrow(ForbiddenException);
  });
});
