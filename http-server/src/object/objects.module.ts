import { Module } from '@nestjs/common';
import { ObjectsService } from './objects.service.js';
import { ObjectsController } from './objects.controller.js';
import {SocketModule} from "../socket/socket.module.js";
@Module({
  imports: [SocketModule],
  providers: [ObjectsService],
  controllers: [ObjectsController],
})
export class ObjectsModule {}
