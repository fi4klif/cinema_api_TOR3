import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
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
import { ShowingsService } from './showings.service';
import { BookingsService } from '../bookings/bookings.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { GetShowingsQueryDto } from './dto/get-showings-query.dto';
import { PaginatedShowingsResponseDto } from './dto/paginated-showings-response.dto';
import {
  ShowingResponseDto,
  ShowingSeatStatusDto,
} from './dto/showing-response.dto';
import { CreateBookingDto } from '../bookings/dto/create-booking.dto';
import { BookingResponseDto } from '../bookings/dto/booking-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(
    private readonly showingsService: ShowingsService,
    private readonly bookingsService: BookingsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new showing and initialize seat map' })
  @ApiCreatedResponse({ type: ShowingResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid input data or film/hall not found',
  })
  create(@Body() createShowingDto: CreateShowingDto) {
    return this.showingsService.create(createShowingDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get paginated, filtered and sorted showings' })
  @ApiOkResponse({ type: PaginatedShowingsResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  findAll(@Query() query: GetShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get showing by ObjectId' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9f',
  })
  @ApiOkResponse({ type: ShowingResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.showingsService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete showing by ObjectId' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9f',
  })
  @ApiNoContentResponse({ description: 'Showing successfully deleted' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  @ApiConflictResponse({ description: 'Showing has active bookings' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.showingsService.remove(id);
  }

  @Get(':id/seats')
  @ApiOperation({ summary: 'Get all seats for a showing with booking status' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9f',
  })
  @ApiOkResponse({ type: [ShowingSeatStatusDto] })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  getSeats(@Param('id', ParseObjectIdPipe) id: string) {
    return this.showingsService.getSeats(id);
  }

  @Post(':id/bookings')
  @ApiOperation({ summary: 'Atomically book seats for a showing' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9f',
  })
  @ApiCreatedResponse({ type: BookingResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid seats, duplicate seats or out of hall bounds',
  })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  @ApiConflictResponse({ description: 'One or more seats are already booked' })
  createBooking(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: CreateBookingDto,
  ) {
    return this.bookingsService.create(id, body);
  }

  @Get(':id/bookings')
  @ApiOperation({ summary: 'Get all bookings for a showing' })
  @ApiParam({
    name: 'id',
    description: '24-character hex ObjectId',
    example: '67570a1b2c3d4e5f6a7b8c9f',
  })
  @ApiOkResponse({ type: [BookingResponseDto] })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId format' })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  getBookings(@Param('id', ParseObjectIdPipe) id: string) {
    return this.bookingsService.findByShowing(id);
  }
}
