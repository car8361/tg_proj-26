import { Module } from '@nestjs/common';
import { MeService } from './me.service.js';
import { MeController } from './me.controller.js';
import {ObjectsService} from "../object/objects.service.js";
import {SocketGateway} from "../socket/socket.gateway.js";

@Module({
  controllers: [MeController],
  providers: [MeService, ObjectsService, SocketGateway],
})
export class MeModule {}
