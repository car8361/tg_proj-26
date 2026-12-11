import { Module } from '@nestjs/common';
import { ObjectService } from './object.service.js';
import { ObjectController } from './object.controller.js';
@Module({
  providers: [ObjectService],
  controllers: [ObjectController],
})
export class ObjectModule {}
