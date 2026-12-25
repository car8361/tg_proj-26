import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service.js';
import { ChatsController } from './chats.controller.js';
import { SocketGateway } from '../socket/socket.gateway.js';
import {ObjectsService} from "../object/objects.service.js";
import {SocketModule} from "../socket/socket.module.js";
import {ObjectsModule} from "../object/objects.module.js";

@Module({
  imports: [SocketModule, ObjectsModule],
  controllers: [ChatsController],
  providers: [ChatsService, SocketGateway, ObjectsService],
})
export class ChatsModule {}
