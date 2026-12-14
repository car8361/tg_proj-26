import {MiddlewareConsumer, Module, NestModule} from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { MailerModule } from './mailer/mailer.module.js';
import { ChatsModule } from './chats/chats.module.js';
import { RelationsModule } from './relations/relations.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { SocketModule } from './socket/socket.module.js';
import {UserIdThrottlerGuard} from "./common/extensions/throttler.extension.js";
import { ThrottlerModule } from "@nestjs/throttler";
import {APP_FILTER, APP_GUARD} from "@nestjs/core";
import { MeModule } from './me/me.module.js';
import { ObjectsModule } from './object/objects.module.js';
import {GlobalExceptionFilter} from "./errors/GlobalExceptionFilter.js";

@Module({
  imports: [AuthModule, PrismaModule, MailerModule, ChatsModule, RelationsModule, ReportsModule, SocketModule, ThrottlerModule.forRoot({
    throttlers: [
      {
        name: "default",
        ttl: 60000,
        limit: 25
      }
    ],
  }), MeModule, ObjectsModule],
  controllers: [],
  providers: [
      {provide: APP_GUARD, useClass: UserIdThrottlerGuard},
      {provide: APP_FILTER, useClass: GlobalExceptionFilter},
  ],
})
export class AppModule {}
