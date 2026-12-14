import { Module } from '@nestjs/common';
import { ObjectsService } from './objects.service.js';
import { ObjectsController } from './objects.controller.js';
@Module({
  providers: [ObjectsService],
  controllers: [ObjectsController],
})
export class ObjectsModule {}
