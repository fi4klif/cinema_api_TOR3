import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/http-exception.filter';

describe('Cinema API (e2e)', () => {
  let app: INestApplication;
  let filmId: string;
  let hallId: string;
  let showingId: string;
  let bookingId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates and removes a complete cinema resource chain', async () => {
    const filmResponse = await request(app.getHttpServer())
      .post('/films')
      .send({
        title: 'E2E Test Film',
        durationMinutes: 125,
        releaseYear: 2027,
      })
      .expect(201);
    filmId = filmResponse.body.id;

    const hallResponse = await request(app.getHttpServer())
      .post('/halls')
      .send({
        name: `E2E Test Hall ${Date.now()}`,
        rows: 4,
        seatsPerRow: 5,
      })
      .expect(201);
    hallId = hallResponse.body.id;

    const showingResponse = await request(app.getHttpServer())
      .post('/showings')
      .send({
        filmId,
        hallId,
        startsAt: '2027-12-31T18:00:00.000Z',
        price: 30000,
      })
      .expect(201);
    showingId = showingResponse.body.id;

    await request(app.getHttpServer())
      .get(
        `/showings?page=1&limit=20&sort=asc&filmId=${filmId}&date=2027-12-31`,
      )
      .expect(200)
      .expect(({ body }) => {
        expect(body.total).toBeGreaterThanOrEqual(1);
        expect(body.items[0]).toMatchObject({
          id: showingId,
          filmTitle: 'E2E Test Film',
        });
        expect(body.page).toBe(1);
        expect(body.limit).toBe(20);
      });

    await request(app.getHttpServer()).get('/showings?page=0').expect(400);

    await request(app.getHttpServer())
      .get('/showings?sort=sideways')
      .expect(400);

    await request(app.getHttpServer())
      .get('/showings?filmId=invalid-id')
      .expect(400);

    const bookingResponse = await request(app.getHttpServer())
      .post(`/showings/${showingId}/bookings`)
      .send({
        seats: [
          { row: 1, seat: 1 },
          { row: 1, seat: 2 },
        ],
      })
      .expect(201);
    bookingId = bookingResponse.body.id;

    await request(app.getHttpServer())
      .post(`/showings/${showingId}/bookings`)
      .send({ seats: [{ row: 1, seat: 1 }] })
      .expect(409);

    await request(app.getHttpServer())
      .post(`/showings/${showingId}/bookings`)
      .send({
        seats: [
          { row: 1, seat: 1 },
          { row: 1, seat: 1 },
        ],
      })
      .expect(400);

    await request(app.getHttpServer())
      .post(`/showings/${showingId}/bookings`)
      .send({ seats: [{ row: 99, seat: 1 }] })
      .expect(400);

    await request(app.getHttpServer())
      .delete(`/showings/${showingId}`)
      .expect(409);

    await request(app.getHttpServer()).delete(`/films/${filmId}`).expect(409);

    await request(app.getHttpServer()).delete(`/halls/${hallId}`).expect(409);

    await request(app.getHttpServer())
      .delete(`/bookings/${bookingId}`)
      .expect(204);

    await request(app.getHttpServer())
      .delete(`/showings/${showingId}`)
      .expect(204);

    await request(app.getHttpServer())
      .delete(`/showings/${showingId}`)
      .expect(404);

    await request(app.getHttpServer()).delete(`/films/${filmId}`).expect(204);

    await request(app.getHttpServer()).delete(`/films/${filmId}`).expect(404);

    await request(app.getHttpServer()).delete(`/halls/${hallId}`).expect(204);

    await request(app.getHttpServer()).delete(`/halls/${hallId}`).expect(404);
  });
});
