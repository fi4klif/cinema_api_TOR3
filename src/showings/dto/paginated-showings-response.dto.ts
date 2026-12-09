import { ApiProperty } from '@nestjs/swagger';
import { ShowingResponseDto } from './showing-response.dto';

export class PaginatedShowingsResponseDto {
  @ApiProperty({ type: [ShowingResponseDto] })
  items: ShowingResponseDto[];

  @ApiProperty({ example: 4 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
