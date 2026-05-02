/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * GET    /api/habits/:id  → get a single habit (requires ?userId=)
 * PATCH  /api/habits/:id  → update habit fields (requires userId in body)
 * DELETE /api/habits/:id  → delete a habit (requires ?userId=)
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

export async function GET(req: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = req.nextUrl.searchParams.get('userId');

    if (!userId || userId.trim() === '') {
      return Response.json(
        { success: false, error: '`userId` query parameter is required.' },
        { status: 400 },
      );
    }

    const useCase = makeGetHabitByIdUseCase();
    const habit = await useCase.execute({ id: params.id, userId });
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

    const useCase = makeUpdateHabitUseCase();
    const habit = await useCase.execute({
      id: params.id,
      userId: userId.trim(),
      name: typeof name === 'string' ? name : undefined,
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
      // null means "clear the reminder", undefined means "leave as-is"
      reminderTime:
        reminderTime === null
          ? null
          : typeof reminderTime === 'string'
          ? reminderTime
          : undefined,
    });

    return ok(habit);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const userId = req.nextUrl.searchParams.get('userId');

    if (!userId || userId.trim() === '') {
      return Response.json(
        { success: false, error: '`userId` query parameter is required.' },
        { status: 400 },
      );
    }

    const useCase = makeDeleteHabitUseCase();
    await useCase.execute({ id: params.id, userId });
    return noContent();
  } catch (error) {
    return handleError(error);
  }
}
