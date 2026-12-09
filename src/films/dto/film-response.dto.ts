import { ApiProperty } from '@nestjs/swagger';
import { FilmDocument } from '../schemas/film.schema';

export class FilmResponseDto {
  @ApiProperty({ example: '67570a1b2c3d4e5f6a7b8c9d' })
  id: string;

  @ApiProperty({ example: 'Inception' })
  title: string;

  @ApiProperty({ example: 148 })
  durationMinutes: number;

  @ApiProperty({ example: 2010 })
  releaseYear: number;

  static fromDocument(doc: FilmDocument): FilmResponseDto {
    const dto = new FilmResponseDto();
    dto.id = doc._id.toString();
    dto.title = doc.title;
    dto.durationMinutes = doc.durationMinutes;
    dto.releaseYear = doc.releaseYear;
    return dto;
  }
}
