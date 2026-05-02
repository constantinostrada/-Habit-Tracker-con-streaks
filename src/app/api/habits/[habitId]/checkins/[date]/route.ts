/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * DELETE /api/habits/[habitId]/checkins/[date]
 *   Removes the check-in for the given habit on the given date.
 *   [date] must be in YYYY-MM-DD format.
 *   Returns 204 No Content whether or not a check-in existed (idempotent).
 *
 * Authentication: userId is read from the `x-user-id` header.
 *
 * Imports: application (use cases), interfaces helpers, infrastructure container.
 */

import { type NextRequest } from 'next/server';

import { makeDeleteCheckInUseCase } from '@/infrastructure/container';

import { handleError, noContent } from '@/interfaces/http/helpers/apiResponse';

interface RouteContext {
  params: { habitId: string; date: string };
}

// ─── DELETE /api/habits/[habitId]/checkins/[date] ─────────────────────────────

export async function DELETE(
  request: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const userId = resolveUserId(request);

    const useCase = makeDeleteCheckInUseCase();
    await useCase.execute({
      habitId: params.habitId,
      date: params.date,
      userId,
    });

    return noContent();
  } catch (error) {
    return handleError(error);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveUserId(request: NextRequest): string {
  return request.headers.get('x-user-id') ?? '__anonymous__';
}
