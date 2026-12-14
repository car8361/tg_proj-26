import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service.js';
import { ChatsController } from './chats.controller.js';
import { SocketGateway } from '../socket/socket.gateway.js';
import {ObjectsService} from "../object/objects.service.js";

@Module({
  controllers: [ChatsController],
  providers: [ChatsService, SocketGateway, ObjectsService],
})
export class ChatsModule {}
