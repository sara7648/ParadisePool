import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller';

describe('UsersController', () => {
  let controller: CommentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
    })
      .useMocker(() => ({}))
      .compile();

    controller = module.get<CommentsController>(CommentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
