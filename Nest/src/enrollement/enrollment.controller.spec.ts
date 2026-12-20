import { Test, TestingModule } from '@nestjs/testing';
import { EnrollementController } from './enrollment.controller';

describe('EnrollementController', () => {
  let controller: EnrollementController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EnrollementController],
    })
      .useMocker(() => ({}))
      .compile();

    controller = module.get<EnrollementController>(EnrollementController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
