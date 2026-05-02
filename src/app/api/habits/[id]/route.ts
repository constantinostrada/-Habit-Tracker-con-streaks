/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * GET    /api/habits/:id  → get a single habit
 * PATCH  /api/habits/:id  → update name / description
 * DELETE /api/habits/:id  → delete a habit
 *
 * Imports: application (use cases, DTOs), interfaces helpers, infrastructure container.
 */

import { type NextRequest } from 'next/server';

import {
  makeDeleteHabitUseCase,
  makeGetHabitByIdUseCase,
  makeUpdateHabitUseCase,
} from '@/infrastructure/container';

import { handleError, noContent, ok } from '@/interfaces/http/helpers/apiResponse';

interface RouteContext {
  params: { id: string };
}

export async function GET(_req: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const useCase = makeGetHabitByIdUseCase();
    const habit = await useCase.execute({ id: params.id });
    return ok(habit);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== 'object') {
      return Response.json({ success: false, error: 'Invalid request body.' }, { status: 400 });
    }

    const { name, description } = body as Record<string, unknown>;

    const useCase = makeUpdateHabitUseCase();
    const habit = await useCase.execute({
      id: params.id,
      name: typeof name === 'string' ? name : undefined,
      description: typeof description === 'string' ? description : undefined,
    });

    return ok(habit);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const useCase = makeDeleteHabitUseCase();
    await useCase.execute({ id: params.id });
    return noContent();
  } catch (error) {
    return handleError(error);
  }
}
