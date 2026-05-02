/**
 * APPLICATION LAYER — Mapper (CheckIn)
 *
 * Translates CheckIn domain entities → CheckInDTOs.
 * Keeps domain types out of the interfaces layer.
 *
 * Imports: domain (CheckIn), application (CheckInDTO).
 */

import type { CheckIn } from '@/domain/entities/CheckIn';
import type { CheckInDTO } from '@/application/dtos/CheckInDTO';

export class CheckInMapper {
  static toDTO(checkIn: CheckIn): CheckInDTO {
    return {
      id: checkIn.id,
      habitId: checkIn.habitId,
      date: checkIn.date.toISOString(),
      notes: checkIn.notes,
      createdAt: checkIn.createdAt.toISOString(),
    };
  }

  static toDTOList(checkIns: CheckIn[]): CheckInDTO[] {
    return checkIns.map(CheckInMapper.toDTO);
  }
}
