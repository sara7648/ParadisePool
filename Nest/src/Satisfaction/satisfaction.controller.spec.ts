import { Test, TestingModule } from '@nestjs/testing';
import { SatisfactionController } from './satisfaction.controller';

describe('UsersController', () => {
  let controller: SatisfactionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SatisfactionController],
    })
      .useMocker(() => ({}))
      .compile();

    controller = module.get<SatisfactionController>(SatisfactionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
