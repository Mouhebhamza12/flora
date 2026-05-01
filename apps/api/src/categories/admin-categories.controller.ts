import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards
} from "@nestjs/common";
import { Request } from "express";
import { AuditService } from "../audit/audit.service";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/categories")
export class AdminCategoriesController {
  constructor(
    private readonly categories: CategoriesService,
    private readonly audit: AuditService
  ) {}

  @Get()
  list() {
    return this.categories.listAll();
  }

  @Post()
  async create(@Body() dto: CreateCategoryDto, @Req() req: Request) {
    const category = await this.categories.create(dto);
    await this.audit.log({
      action: "category.create",
      entity: "category",
      entityId: category.id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return category;
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateCategoryDto, @Req() req: Request) {
    const category = await this.categories.update(id, dto);
    await this.audit.log({
      action: "category.update",
      entity: "category",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return category;
  }

  @Delete(":id")
  async remove(@Param("id") id: string, @Req() req: Request) {
    const category = await this.categories.remove(id);
    await this.audit.log({
      action: "category.delete",
      entity: "category",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return category;
  }
}
