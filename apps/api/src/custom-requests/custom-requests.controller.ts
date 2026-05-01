import { BadRequestException, Body, Controller, Post, UploadedFiles, UseInterceptors } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { FilesInterceptor } from "@nestjs/platform-express";
import { CreateCustomRequestDto } from "./dto/create-custom-request.dto";
import { CustomRequestsService } from "./custom-requests.service";

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const maxCustomRequestImages = 4;

@Controller("custom-requests")
export class CustomRequestsController {
  constructor(private readonly customRequests: CustomRequestsService) {}

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post()
  @UseInterceptors(
    FilesInterceptor("images", maxCustomRequestImages, {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!imageMimeTypes.includes(file.mimetype)) {
          return cb(new BadRequestException("Only PNG, JPG or WebP images are allowed"), false);
        }
        return cb(null, true);
      }
    })
  )
  create(
    @Body() dto: CreateCustomRequestDto,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    return this.customRequests.create(dto, files ?? []);
  }
}
