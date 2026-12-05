import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection, OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer, WsException
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import {HttpException, UsePipes, ValidationPipe} from "@nestjs/common";
import sessionware from "../middleware/session.js"

@UsePipes(new ValidationPipe({
  whitelist: true,
  exceptionFactory: (errors) => new WsException(errors),
}))
@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL, credentials: true }
})
export class SocketGateway implements OnGatewayInit {
  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    server.engine.use(sessionware);
    server.use(async (socket: Socket, next) => {
      try {
        const verified = socket.request.session.verified;
        if (!verified) {
          socket.emit("room:kicked", {reason: "You aren't logged in or verified"});
          return next(new Error("Not logged in or verified"));
        }
        next();
      } catch (err) {
        socket.emit("room:kicked", {reason: "Server error"})
        socket.disconnect();
        next(err as Error);
      }
    });
  }

  @SubscribeMessage("room:join")
  async joinRoom(@ConnectedSocket() client: Socket) {
    const userId = client.request.session.userId;
    await client.join(`chat:${userId.toString()}`);
    return { ok: true };
  }

  /*
  async broadcastMessage(roomId: string[], senderName: string, senderId: bigint, message: string) {
    try {
      this.server.to(roomId).emit('message:sent', {senderName, senderId, message});
    } catch (err) {
      throw err; //je vpořádku throwovat errory? (vícekrát)
    }
  }

  async broadcastMessageUpdate(userId: bigint, roomId: string[], newMessage: string) {
    try {
      this.server.to(roomId).emit('message:update', {userId, newMessage});
    } catch (err) {
      throw err;
    }
  }
  */

  /**
   * - data musí být převedena na string
   */
  exitRoom<T>(roomId: string, data?: T) {
    try {
      this.server.to(roomId).emit("room:exit", data);
      this.server.to(roomId).disconnectSockets(true);
    } catch (err) {
      console.error("Error at socket.gateway.ts: ", err);
      throw err;
    }
  }

  /**
   * - data musí být převedena na string
   */
  emitMessageToRoom<T>(roomIds: string[], toEmit: string, data: T) {
    try {
      this.server.to(roomIds).emit(toEmit, data);
    } catch (err) {
      console.error("Error at socket.gateway.ts: ", err);
      throw err;
    }
  }
}
