import {IsBoolean, IsNumber, IsString} from "class-validator";

export const allowedExtensions = ["png", "jpg", "jpeg"];

export const allowedExtensionsContentType: Record <string, string> = {
	"png": "image/png",
	"jpg": "image/jpeg",
	"jpeg": "image/jpeg",
};

export type AllowedExtensionsInterface = "png" | "jpg" | "jpeg";

export class ConfirmUploadDto {
	@IsString()
	destination: string;
	@IsString()
	metadata: string;
}

export class PatchFileDto {
	@IsString()
	destination: string;
	@IsString()
	metadata: string;
	@IsBoolean()
	success: boolean;
}