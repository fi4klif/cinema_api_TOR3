import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';
import {
  HallResponseDto,
  HallWithSeatsResponseDto,
} from './dto/hall-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new hall' })
  @ApiCreatedResponse({ type: HallResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Hall with this name already exists' })
  create(@Body() createHallDto: CreateHallDto) {
    return this.hallsService.create(createHallDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all halls' })
  @ApiOkResponse({ type: [HallResponseDto] })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hall by ObjectId with generated seat matrix' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9e',
  })
  @ApiOkResponse({ type: HallWithSeatsResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.hallsService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete hall by ObjectId' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9e',
  })
  @ApiNoContentResponse({ description: 'Hall successfully deleted' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Hall not found' })
  @ApiConflictResponse({ description: 'Hall has dependent showings' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.hallsService.remove(id);
  }
}
