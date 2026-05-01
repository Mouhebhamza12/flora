import { Body, Controller, Get, Patch, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { AuditService } from "../audit/audit.service";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { UpdateSettingsDto } from "./dto/update-settings.dto";
import { SettingsService } from "./settings.service";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/settings")
export class AdminSettingsController {
  constructor(
    private readonly settings: SettingsService,
    private readonly audit: AuditService
  ) {}

  @Get()
  get() {
    return this.settings.getSettings();
  }

  @Patch()
  async update(@Body() dto: UpdateSettingsDto, @Req() req: Request) {
    const settings = await this.settings.update(dto);
    await this.audit.log({
      action: "settings.update",
      entity: "settings",
      entityId: settings.id,
      adminId: (req.user as { adminId?: string })?.adminId,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return settings;
  }
}
