import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards
} from '@nestjs/common';
import { ChatsService } from './chats.service.js';
import {
  MessageDto,
  GetMessagesDto,
  PatchMessagesDto,
  UpdateChatDto,
  CreateMemberDto,
  UpdateMemberDto, CreateChatDto, PostFileDto
} from "./dto/chat.dto.js";
import {
  ChatTypes,
  IsChatPrivilage, IsChatType, IsFriends,
  IsHigherPriority, IsHigherThanNewRole, IsMember,
  IsMessageOwner, OwnsFiles,
  Roles
} from "./chats.guard.js";
import {SessionVerified} from "../auth/auth.guard.js";
import {SessionUserId} from "../common/decorators/session-user-id/session-user-id.decorator.js";
import {ParseBigintPipe} from "../common/decorators/parse-bigint-pipe/parse-bigint-pipe.decorator.js";
import {SessionUsername} from "../common/decorators/session-username/session-username.decorator.js";
import type { Request } from "express";
import {ObjectsService} from "../object/objects.service.js";
import {PatchPictureDto} from "./dto/chat.dto.js";
import {ChatEnum} from "../generated/prisma/enums.js";

@Controller('chats')
@UseGuards(SessionVerified)
export class ChatsController {
  constructor(private readonly chatsService: ChatsService, private readonly objectService: ObjectsService) {}

  @Get("/:chatId/file/:fileId")
  @UseGuards(IsMember)
  async getFile(@Param("fileId", ParseBigintPipe) fileId: bigint) {
    return { url: await this.chatsService.getFileUrl(fileId)};
  }

  @Post("/:chatId/file")
  @UseGuards(IsMember)
  async postFiles(@Body() body: PostFileDto, @Param("chatId") chatId: bigint, @SessionUserId() userId: bigint) {
    const {name, length} = body
    if (length > Number(process.env.CLOUDFLARE_UPLOAD_MAX_MB) * 1024 * 1024) throw new ConflictException("Upload too large");
    const id = await this.chatsService.initFile(userId, chatId, name, length);
    const url = await this.objectService.getPresignedUpload(`cfl:${id}`, length);
    return {url, id: String(id)};
  }

  @Post("/:chatId/messages") //CHANGED - chatId removed from params, old enpoint: "/:chatId/messages"
  @UseGuards(IsMember)
  @UseGuards(OwnsFiles)
  @HttpCode(201)
  async postMessage(
      @Body() body: MessageDto,
      @Param("chatId", ParseBigintPipe) chatId: bigint,
      @SessionUserId() userId: bigint,
      @SessionUsername() username: string
  ) {
    const { message } = body;
    await this.chatsService.handleMessage(userId, chatId, username, message, body.files);
    return {success: true, created: true};
  }

  @Delete("/messages/:messageId")
  @UseGuards(IsMessageOwner)
  @HttpCode(204)
  async delMessage(@Param('messageId', ParseBigintPipe) messageId: bigint) {
    await this.chatsService.delMessage(messageId);
    return {success: true};
  }

  @Patch("/messages/:messageId")
  @UseGuards(IsMessageOwner)
  @HttpCode(204)
  async patchMessage(
      @Body() body: PatchMessagesDto,
      @Param('messageId', ParseBigintPipe) messageId: bigint,
  ) {
    const newMessage = body.message;
    const files = body.files;
    await this.chatsService.updMessage(messageId, newMessage, files);
    return {success: true};
  }

  @Get("/:chatId/messages")
  @UseGuards(IsMember)
  @HttpCode(200)
  async getMessages(@Param('chatId', ParseBigintPipe) chatId: bigint) {
    const messages = await this.chatsService.getMessages(chatId);
    return {success: true, messages};
  }

  @Get("/:chatId/members")
  @HttpCode(200)
  @Roles(["OWNER", "ADMIN", "USER"])
  @UseGuards(IsChatPrivilage)
  async getMembers(@Param('chatId', ParseBigintPipe) chatId: bigint) {
    const members = await this.chatsService.getMembers(chatId);
    return {success: true, members};
  }

  @Post("/:chatId/members")
  @Roles(["OWNER", "ADMIN"])
  @UseGuards(IsChatPrivilage)
  @UseGuards(IsFriends)
  @HttpCode(201)
  async addMember(@SessionUserId() userId: bigint, @Body() body: CreateMemberDto, @Param('chatId', ParseBigintPipe) chatId: bigint) {
    const { targetIds } = body;
    await this.chatsService.createMembers(userId, targetIds, chatId);
    return {success: true};
  }

  @Patch("/:chatId/members/:memberId")
  @Roles(["OWNER"])
  @UseGuards(IsChatPrivilage)
  @HttpCode(200)
  async updateMember(@Body() body: UpdateMemberDto, @SessionUserId() userId: bigint, @Param('memberId', ParseBigintPipe) memberId: bigint) {
    const { newRole } = body;
    await this.chatsService.updateMember(userId, memberId, newRole);
    return {success: true};
  }

  @Delete("/:chatId/members/:memberId")
  @UseGuards(IsHigherPriority)
  @HttpCode(204)
  async delMember(@Param('chatId', ParseBigintPipe) chatId: bigint, @Param('memberId', ParseBigintPipe) memberId: bigint) {
    await this.chatsService.deleteMember(memberId);
    return {success: true};
  }

  @Delete("/:chatId/members/leave")
  async leaveChat(@Param('chatId', ParseBigintPipe) chatId: bigint, @SessionUserId() userId: bigint) {
    await this.chatsService.leaveChat(userId, chatId);
    return {success: true};
  }

  @Get("/")
  @HttpCode(200)
  async getChats(@SessionUserId() userId: bigint) {
    return await this.chatsService.getChats(userId);
  }

  @Get("/:chatId")
  @UseGuards(IsMember)
  @HttpCode(200)
  async getChat(@SessionUserId() userId: bigint, @Param('chatId', ParseBigintPipe) chatId: bigint) {
    const result = await this.chatsService.getChat(userId, chatId);
    return {chat: result};
  }

  @Post("/")
  @HttpCode(200)
  async createChat(@SessionUserId() userId: bigint, @Body() body: CreateChatDto) {
    const id = await this.chatsService.createChat(userId, body.chatType, body.targetId);
    console.log(`ID: ${id}`)
    return {success: true, id: id};
  }

  @Patch("/:chatId")
  @UseGuards(IsChatPrivilage)
  @Roles(["OWNER", "ADMIN"])
  @HttpCode(204)
  async updateChat(@Body() body: UpdateChatDto, @Param('chatId', ParseBigintPipe) chatId: bigint) {
    let { name } = body;
    await this.chatsService.updateChat(chatId, name);
    return {success: true};
  }

  @Delete("/:chatId")
  @UseGuards(IsChatPrivilage)
  @Roles(["OWNER"])
  @HttpCode(204)
  async deleteChat(@Param('chatId', ParseBigintPipe) chatId: bigint) {
    await this.chatsService.deleteChat(chatId);
    return {success: true};
  }

  @Patch("/:chatId/picture")
  @UseGuards(IsMember)
  @HttpCode(200)
  async patchChatPicture(@Param("chatId", ParseBigintPipe) chatId: bigint, @Body() body: PatchPictureDto) {
    const url = await this.objectService.getPresignedUpload(`cid:${chatId}`, body.length);
    return {url: url};
  }
}
