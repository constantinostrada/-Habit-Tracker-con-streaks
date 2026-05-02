/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * POST /api/habits/:id/complete
 *
 * Marks a habit as completed for the given (or current) date,
 * recalculates the streak, and returns the updated Habit DTO.
 *
 * Requires userId in the request body to enforce ownership.
 *
 * Imports: application (use cases, DTOs), interfaces helpers, infrastructure container.
 */

import { type NextRequest } from 'next/server';

import { makeCompleteHabitUseCase } from '@/infrastructure/container';

import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';

interface RouteContext {
  params: { id: string };
}

export async function POST(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== 'object') {
      return Response.json({ success: false, error: 'Invalid request body.' }, { status: 400 });
    }

    const { userId, date: rawDate } = body as Record<string, unknown>;

    if (typeof userId !== 'string' || userId.trim() === '') {
      return Response.json(
        { success: false, error: '`userId` is required and must be a non-empty string.' },
        { status: 400 },
      );
    }

    const date = typeof rawDate === 'string' ? rawDate : undefined;

    const useCase = makeCompleteHabitUseCase();
    const habit = await useCase.execute({ id: params.id, userId: userId.trim(), date });
    return ok(habit);
  } catch (error) {
    return handleError(error);
  }
}
