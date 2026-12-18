import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import type { Response } from 'express';
import { join } from 'node:path';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('serves the sample catalog interface', () => {
      const sendFile = jest.fn();
      const response = { sendFile } as unknown as Response;

      appController.getHome(response);

      expect(sendFile).toHaveBeenCalledWith(join(__dirname, 'web', 'index.html'));
    });
  });
});
