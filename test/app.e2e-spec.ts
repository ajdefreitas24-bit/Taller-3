import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('serves the sample catalog interface at /', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/)
      .expect(/id="sample-form"/);
  });

  it('serves the GraphQL sample catalog', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: '{ samples { id titulo estado propiedades fechaRecoleccion sector } }',
      })
      .expect(200);

    expect(response.body.errors).toBeUndefined();
    expect(Array.isArray(response.body.data.samples)).toBe(true);
  });

  afterEach(async () => {
    await app.close();
  });
});
