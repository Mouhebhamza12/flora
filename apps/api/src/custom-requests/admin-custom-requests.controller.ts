import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { AuditService } from "../audit/audit.service";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CustomRequestsService } from "./custom-requests.service";
import { ConvertCustomRequestDto } from "./dto/convert-custom-request.dto";
import { UpdateCustomRequestDto } from "./dto/update-custom-request.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/custom-requests")
export class AdminCustomRequestsController {
  constructor(
    private readonly customRequests: CustomRequestsService,
    private readonly audit: AuditService
  ) {}

  @Get()
  list() {
    return this.customRequests.listAll();
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateCustomRequestDto, @Req() req: Request) {
    const updated = await this.customRequests.update(id, dto);
    await this.audit.log({
      action: "custom-request.update",
      entity: "custom_request",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      metadata: { ...dto },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return updated;
  }

  @Post(":id/convert-to-order")
  async convert(@Param("id") id: string, @Body() dto: ConvertCustomRequestDto, @Req() req: Request) {
    const order = await this.customRequests.convertToOrder(id, dto);
    await this.audit.log({
      action: "custom-request.convert",
      entity: "custom_request",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      metadata: { orderId: order.id },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return order;
  }
}
