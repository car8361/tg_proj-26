import {IsId, IsIdArray, IsNumberArray} from "../../common/decorators/is-id/is-id.decorator.js"
import {IsEnum, IsNotEmpty, IsString, Length, IsOptional, IsNumber, ArrayMaxSize} from "class-validator";
import { PrivilageEnum, ChatEnum } from "../../generated/prisma/enums.js";
import {Optional} from "@nestjs/common";

export class PostFileDto {
	@IsNumber()
	length: number;
	@IsString()
	@Length(1, 128)
	name: string;
}


export class CreateChatDto {
	@IsEnum(ChatEnum)
	chatType: ChatEnum;
	@IsId()
	@IsOptional()
	targetId: bigint;
}

/**
 * Přijímá:
 * - chatId
 * - message
 */


export class MessageDto {
	@IsString()
	@IsNotEmpty()
	@Length(1, 500)
	message: string;
	@IsOptional()
	@IsIdArray()
	@ArrayMaxSize(5)
	files: bigint[];
}

/**
 * Přijímá:
 * - chatId
 * - messageId
 */

export class GetMessagesDto {
	@IsId()
	chatId: bigint;
	@IsId()
	messageId: bigint;
}

/**
 * Přijímá:
 * - message
 */

export class PatchMessagesDto {
	@Length(1, 500)
	message: string;
	@IsIdArray()
	files: bigint[];
}

/**
 * Přijímá
 * - **name**
 *
 * Optional:
 * - newOwnerId
 */

export class UpdateChatDto {
	@Length(1, 64)
	name: string;
}

export class CreateMemberDto {
	@IsIdArray()
	targetIds: bigint[];
}

export class UpdateMemberDto {
	@IsEnum(PrivilageEnum)
	newRole: PrivilageEnum;
}

export class PatchPictureDto {
	@IsNumber()
	length: number;
}