/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * POST /api/habits/:id/complete
 *
 * Marks a habit as completed for the given (or current) date,
 * recalculates the streak, and returns the updated Habit DTO.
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
    let date: string | undefined;

    // Body is optional — an empty body means "complete today".
    const text = await request.text();
    if (text) {
      const body: unknown = JSON.parse(text);
      if (body && typeof body === 'object') {
        const { date: rawDate } = body as Record<string, unknown>;
        if (typeof rawDate === 'string') {
          date = rawDate;
        }
      }
    }

    const useCase = makeCompleteHabitUseCase();
    const habit = await useCase.execute({ id: params.id, date });
    return ok(habit);
  } catch (error) {
    return handleError(error);
  }
}
