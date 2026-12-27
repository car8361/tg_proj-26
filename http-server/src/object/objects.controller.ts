import {Body, Controller, Patch, UseGuards} from '@nestjs/common';
import {ConfirmUploadDto, PatchFileDto} from "./dto/object.dto.js";
import {HasCloudflareHeader} from "./objects.guard.js";
import {ObjectsService} from "./objects.service.js";

@UseGuards(HasCloudflareHeader)
@Controller('objects')
export class ObjectsController {
	constructor(private readonly objectService: ObjectsService) {}
	@Patch("/")
	async confirmUpload(@Body() body: ConfirmUploadDto) {
		return {path: await this.objectService.saveUpload(body.destination, body.metadata)};
	}

	@Patch("/file")
	async patchFile(@Body() body: PatchFileDto) {
		await this.objectService.patchFile(body.destination, body.metadata, body.success);
		return;
	}
}
