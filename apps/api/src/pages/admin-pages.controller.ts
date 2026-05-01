import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { AuditService } from "../audit/audit.service";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CreatePageDto } from "./dto/create-page.dto";
import { UpdatePageDto } from "./dto/update-page.dto";
import { PagesService } from "./pages.service";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/pages")
export class AdminPagesController {
  constructor(
    private readonly pages: PagesService,
    private readonly audit: AuditService
  ) {}

  @Get()
  list() {
    return this.pages.listAll();
  }

  @Post()
  async create(@Body() dto: CreatePageDto, @Req() req: Request) {
    const page = await this.pages.create(dto);
    await this.audit.log({
      action: "page.create",
      entity: "page",
      entityId: page.id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return page;
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdatePageDto, @Req() req: Request) {
    const page = await this.pages.update(id, dto);
    await this.audit.log({
      action: "page.update",
      entity: "page",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return page;
  }

  @Delete(":id")
  async remove(@Param("id") id: string, @Req() req: Request) {
    const page = await this.pages.remove(id);
    await this.audit.log({
      action: "page.delete",
      entity: "page",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return page;
  }
}
