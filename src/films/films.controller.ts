import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new film' })
  @ApiCreatedResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  create(@Body() createFilmDto: CreateFilmDto) {
    return this.filmsService.create(createFilmDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all films' })
  @ApiOkResponse({ type: [FilmResponseDto] })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get film by ObjectId' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9d',
  })
  @ApiOkResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update film by ObjectId' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9d',
  })
  @ApiOkResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format or payload' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateFilmDto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, updateFilmDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete film by ObjectId' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9d',
  })
  @ApiNoContentResponse({ description: 'Film successfully deleted' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Film not found' })
  @ApiConflictResponse({ description: 'Film has dependent showings' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.filmsService.remove(id);
  }
}
