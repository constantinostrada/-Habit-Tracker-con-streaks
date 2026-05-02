/**
 * INFRASTRUCTURE LAYER — ID Generator
 *
 * Implements the IIdGenerator port (defined in application) using the
 * `uuid` package. Infrastructure is the only layer that knows about uuid.
 *
 * Imports: application (IIdGenerator interface), third-party (uuid).
 */

import { v4 as uuidv4 } from 'uuid';

import type { IIdGenerator } from '@/application/use-cases/CreateHabitUseCase';

export class UuidGenerator implements IIdGenerator {
  generate(): string {
    return uuidv4();
  }
}
