import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { randomUUID } from "crypto";
import { Request } from "express";
import { AuditService } from "../audit/audit.service";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { PrismaService } from "../prisma/prisma.service";
import { StorageService } from "../storage/storage.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ProductsService } from "./products.service";

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const maxProductImages = 4;

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/products")
export class AdminProductsController {
  constructor(
    private readonly products: ProductsService,
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly audit: AuditService
  ) { }

  @Get()
  list() {
    return this.products.listAll();
  }

  @Post()
  async create(@Body() dto: CreateProductDto, @Req() req: Request) {
    try {
      const product = await this.products.create(dto);
      await this.audit.log({
        action: "product.create",
        entity: "product",
        entityId: product.id,
        adminId: (req.user as { adminId?: string })?.adminId,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"] as string | undefined
      });
      return product;
    } catch (error) {
      console.error("Product creation error:", error);
      throw error;
    }
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateProductDto, @Req() req: Request) {
    try {
      const product = await this.products.update(id, dto);
      await this.audit.log({
        action: "product.update",
        entity: "product",
        entityId: id,
        adminId: (req.user as { adminId?: string })?.adminId,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"] as string | undefined
      });
      return product;
    } catch (error) {
      console.error(`Product update error (${id}):`, error);
      throw error;
    }
  }

  @Delete(":id")
  async remove(@Param("id") id: string, @Req() req: Request) {
    const product = await this.products.remove(id);
    await this.audit.log({
      action: "product.delete",
      entity: "product",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return product;
  }

  @Post(":id/images")
  @UseInterceptors(
    FilesInterceptor("images", maxProductImages, {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!imageMimeTypes.includes(file.mimetype)) {
          return cb(new BadRequestException("Only PNG, JPG or WebP images are allowed"), false);
        }
        return cb(null, true);
      }
    })
  )
  async uploadImages(
    @Param("id") id: string,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    if (!files || files.length === 0) {
      throw new BadRequestException("No files uploaded");
    }

    const existingImages = await this.prisma.productImage.count({
      where: { productId: id }
    });

    if (existingImages >= maxProductImages) {
      throw new BadRequestException(`Max ${maxProductImages} images allowed per product`);
    }

    if (existingImages + files.length > maxProductImages) {
      throw new BadRequestException(`Max ${maxProductImages} images allowed per product`);
    }

    try {
      const uploads = await Promise.all(
        files.map(async (file, index) => {
          const extension = file.originalname.split(".").pop() ?? "jpg";
          const key = `products/${id}/${randomUUID()}.${extension}`;
          await this.storage.upload(key, file.buffer, file.mimetype);
          return this.prisma.productImage.create({
            data: {
              productId: id,
              key,
              position: existingImages + index,
              isPrimary: existingImages === 0 && index === 0
            }
          });
        })
      );

      return { ok: true, images: uploads };
    } catch (error) {
      console.error(`Image upload error for product ${id}:`, error);
      throw error;
    }
  }

  @Delete(":id/images/:imageId")
  async removeImage(@Param("id") id: string, @Param("imageId") imageId: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId }
    });

    if (!image || image.productId !== id) {
      return { ok: false, message: "Image not found" };
    }

    await this.prisma.productImage.delete({ where: { id: imageId } });
    return { ok: true };
  }
}
