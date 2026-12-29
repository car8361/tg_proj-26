import { Module } from '@nestjs/common';
import { RelationsService } from './relations.service.js';
import { RelationsController } from './relations.controller.js';
import {SocketGateway} from "../socket/socket.gateway.js";
import {ObjectsModule} from "../object/objects.module.js";

@Module({
  imports: [ObjectsModule, SocketGateway],
  controllers: [RelationsController],
  providers: [RelationsService, SocketGateway],
})
export class RelationsModule {}
