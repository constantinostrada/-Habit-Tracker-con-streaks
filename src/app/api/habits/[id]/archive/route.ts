/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * POST /api/habits/:id/archive
 *
 * Archives the specified habit. An archived habit is hidden from normal
 * listing queries but remains in the store and can be retrieved with
 * includeArchived=true.
 *
 * Requires userId in the request body to enforce ownership.
 *
 * Imports: application (use cases, DTOs), interfaces helpers, infrastructure container.
 */

import { type NextRequest } from 'next/server';

import { makeArchiveHabitUseCase } from '@/infrastructure/container';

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

    const { userId } = body as Record<string, unknown>;

    if (typeof userId !== 'string' || userId.trim() === '') {
      return Response.json(
        { success: false, error: '`userId` is required and must be a non-empty string.' },
        { status: 400 },
      );
    }

    const useCase = makeArchiveHabitUseCase();
    const habit = await useCase.execute({ id: params.id, userId: userId.trim() });
    return ok(habit);
  } catch (error) {
    return handleError(error);
  }
}
