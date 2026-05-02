/**
 * APPLICATION LAYER — Unit Tests: CreateCheckInUseCase
 */

import { CreateCheckInUseCase } from '@/application/use-cases/CreateCheckInUseCase';
import { CheckIn } from '@/domain/entities/CheckIn';
import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';
import type { IIdGenerator } from '@/application/use-cases/CreateHabitUseCase';

// ─── Stubs ────────────────────────────────────────────────────────────────────

class StubIdGenerator implements IIdGenerator {
  private counter = 0;
  generate(): string {
    return `ci-${++this.counter}`;
  }
}

class StubHabitRepository implements IHabitRepository {
  private habits = new Map<string, Habit>();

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

class StubCheckInRepository implements ICheckInRepository {
  private store = new Map<string, CheckIn>();

  async findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null> {
    const key = `${habitId}::${date.toISOString()}`;
    return this.store.get(key) ?? null;
  }
  async findByHabitInRange(habitId: string, from: Date, to: Date): Promise<CheckIn[]> {
    return Array.from(this.store.values()).filter(
      (c) => c.habitId === habitId && c.date >= from && c.date <= to,
    );
  }
  async create(checkIn: CheckIn): Promise<void> {
    const key = `${checkIn.habitId}::${checkIn.date.toISOString()}`;
    this.store.set(key, checkIn);
  }
  async delete(id: string): Promise<void> {
    for (const [k, v] of this.store.entries()) {
      if (v.id === id) {
        this.store.delete(k);
        return;
      }
    }
  }

  size(): number {
    return this.store.size;
  }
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
  // Inject extra fields for ownership/archived tests
  Object.assign(habit as unknown as Record<string, unknown>, overrides);
  return habit;
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CreateCheckInUseCase', () => {
  let habitRepo: StubHabitRepository;
  let checkInRepo: StubCheckInRepository;
  let idGen: StubIdGenerator;
  let useCase: CreateCheckInUseCase;

  beforeEach(() => {
    habitRepo = new StubHabitRepository();
    checkInRepo = new StubCheckInRepository();
    idGen = new StubIdGenerator();
    useCase = new CreateCheckInUseCase(checkInRepo, habitRepo, idGen);
  });

  it('throws NotFoundException when habit does not exist', async () => {
    await expect(
      useCase.execute({ habitId: 'h-999', date: '2024-07-10', userId: 'u-1' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('creates a new checkIn and returns a DTO', async () => {
    habitRepo.seed(makeHabit('h-1'));

    const dto = await useCase.execute({
      habitId: 'h-1',
      date: '2024-07-10',
      userId: 'u-1',
    });

    expect(dto.id).toBe('ci-1');
    expect(dto.habitId).toBe('h-1');
    expect(dto.date).toBe('2024-07-10T00:00:00.000Z');
    expect(checkInRepo.size()).toBe(1);
  });

  it('stores notes when provided', async () => {
    habitRepo.seed(makeHabit('h-1'));

    const dto = await useCase.execute({
      habitId: 'h-1',
      date: '2024-07-10',
      notes: 'Felt great!',
      userId: 'u-1',
    });

    expect(dto.notes).toBe('Felt great!');
  });

  it('defaults date to today UTC when not provided', async () => {
    habitRepo.seed(makeHabit('h-1'));

    const before = CheckIn.normaliseDate(new Date());
    const dto = await useCase.execute({ habitId: 'h-1', userId: 'u-1' });
    const after = CheckIn.normaliseDate(new Date());

    const resultDate = new Date(dto.date);
    expect(resultDate.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(resultDate.getTime()).toBeLessThanOrEqual(after.getTime());
  });

  it('is idempotent: returns existing checkIn without creating a duplicate', async () => {
    habitRepo.seed(makeHabit('h-1'));

    const first = await useCase.execute({
      habitId: 'h-1',
      date: '2024-07-10',
      userId: 'u-1',
    });
    const second = await useCase.execute({
      habitId: 'h-1',
      date: '2024-07-10',
      userId: 'u-1',
    });

    expect(first.id).toBe(second.id);
    expect(checkInRepo.size()).toBe(1); // No duplicate created
  });

  it('normalises ISO timestamps to midnight UTC before lookup', async () => {
    habitRepo.seed(makeHabit('h-1'));

    // Create with a specific timestamp
    const first = await useCase.execute({
      habitId: 'h-1',
      date: '2024-07-10T08:30:00.000Z',
      userId: 'u-1',
    });

    // Second call with a different time on the same UTC day — should be idempotent
    const second = await useCase.execute({
      habitId: 'h-1',
      date: '2024-07-10T23:00:00.000Z',
      userId: 'u-1',
    });

    expect(first.id).toBe(second.id);
    expect(checkInRepo.size()).toBe(1);
  });

  it('throws ForbiddenException when userId does not match habit owner', async () => {
    const habit = makeHabit('h-1', { userId: 'owner-1' });
    habitRepo.seed(habit);

    await expect(
      useCase.execute({ habitId: 'h-1', date: '2024-07-10', userId: 'intruder-99' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('allows access when userId matches habit owner', async () => {
    const habit = makeHabit('h-1', { userId: 'owner-1' });
    habitRepo.seed(habit);

    await expect(
      useCase.execute({ habitId: 'h-1', date: '2024-07-10', userId: 'owner-1' }),
    ).resolves.toBeDefined();
  });

  it('throws ConflictException when habit is archived', async () => {
    const habit = makeHabit('h-1', { archived: true });
    habitRepo.seed(habit);

    await expect(
      useCase.execute({ habitId: 'h-1', date: '2024-07-10', userId: 'u-1' }),
    ).rejects.toThrow(ConflictException);
  });
});
