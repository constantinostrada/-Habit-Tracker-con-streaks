/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * GET  /api/habits  → list habits for a user
 * POST /api/habits  → create a new habit
 *
 * Pattern: validate input → call use case → serialize output.
 * No business logic here.
 *
 * Query params for GET:
 *   userId          (required) — scopes the list to this user
 *   includeArchived (optional) — "true" to include archived habits
 *
 * Imports: application (use cases, DTOs), interfaces helpers, infrastructure container.
 */

import { type NextRequest } from 'next/server';

import {
  makeCreateHabitUseCase,
  makeGetAllHabitsUseCase,
} from '@/infrastructure/container';

import type { CreateHabitInputDTO } from '@/application/dtos/HabitDTO';

import { created, handleError, ok } from '@/interfaces/http/helpers/apiResponse';

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const { searchParams } = request.nextUrl;
    const userId = searchParams.get('userId');

    if (!userId || userId.trim() === '') {
      return Response.json(
        { success: false, error: '`userId` query parameter is required.' },
        { status: 400 },
      );
    }

    const includeArchived = searchParams.get('includeArchived') === 'true';

    const useCase = makeGetAllHabitsUseCase();
    const habits = await useCase.execute({ userId, includeArchived });
    return ok(habits);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== 'object') {
      return Response.json({ success: false, error: 'Invalid request body.' }, { status: 400 });
    }

    const {
      userId,
      name,
      description,
      frequencyType,
      frequencyTarget,
      color,
      icon,
      reminderTime,
    } = body as Record<string, unknown>;

    if (typeof userId !== 'string' || userId.trim() === '') {
      return Response.json(
        { success: false, error: '`userId` is required and must be a non-empty string.' },
        { status: 400 },
      );
    }

    if (typeof name !== 'string' || name.trim() === '') {
      return Response.json(
        { success: false, error: '`name` is required and must be a non-empty string.' },
        { status: 400 },
      );
    }

    const dto: CreateHabitInputDTO = {
      userId: userId.trim(),
      name: name.trim(),
      description: typeof description === 'string' ? description : undefined,
      frequencyType:
        frequencyType === 'daily' ||
        frequencyType === 'weekly_count' ||
        frequencyType === 'specific_days'
          ? frequencyType
          : undefined,
      frequencyTarget:
        typeof frequencyTarget === 'number' || Array.isArray(frequencyTarget)
          ? (frequencyTarget as number | number[])
          : undefined,
      color: typeof color === 'string' ? color : undefined,
      icon: typeof icon === 'string' ? icon : undefined,
      reminderTime: typeof reminderTime === 'string' ? reminderTime : undefined,
    };

    const useCase = makeCreateHabitUseCase();
    const habit = await useCase.execute(dto);
    return created(habit);
  } catch (error) {
    return handleError(error);
  }
}
