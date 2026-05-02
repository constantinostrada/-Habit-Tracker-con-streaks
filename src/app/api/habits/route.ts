/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * GET  /api/habits  → list all habits
 * POST /api/habits  → create a new habit
 *
 * Pattern: validate input → call use case → serialize output.
 * No business logic here.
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

export async function GET(): Promise<Response> {
  try {
    const useCase = makeGetAllHabitsUseCase();
    const habits = await useCase.execute();
    return ok(habits);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body: unknown = await request.json();

    // Input validation (not business validation — that lives in domain).
    if (!body || typeof body !== 'object') {
      return Response.json({ success: false, error: 'Invalid request body.' }, { status: 400 });
    }

    const { name, description, frequency } = body as Record<string, unknown>;

    if (typeof name !== 'string' || name.trim() === '') {
      return Response.json(
        { success: false, error: '`name` is required and must be a non-empty string.' },
        { status: 400 },
      );
    }

    const dto: CreateHabitInputDTO = {
      name: name.trim(),
      description: typeof description === 'string' ? description : undefined,
      frequency:
        frequency === 'daily' || frequency === 'weekly' ? frequency : undefined,
    };

    const useCase = makeCreateHabitUseCase();
    const habit = await useCase.execute(dto);
    return created(habit);
  } catch (error) {
    return handleError(error);
  }
}
