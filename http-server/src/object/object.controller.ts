import {Body, Controller, Patch, UseGuards} from '@nestjs/common';
import {ConfirmUploadDto} from "./dto/object.dto.js";
import {HasCloudflareHeader} from "./object.guard.js";
import {ObjectService} from "./object.service.js";

@UseGuards(HasCloudflareHeader)
@Controller('object')
export class ObjectController {
	constructor(private readonly objectService: ObjectService) {}
	@Patch("/")
	async confirmUpload(@Body() body: ConfirmUploadDto) {
		await this.objectService.saveUpload(body.key);
	}
}
