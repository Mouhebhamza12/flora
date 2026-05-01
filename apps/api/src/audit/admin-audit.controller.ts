import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AuditLog } from "@prisma/client";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/audit")
export class AdminAuditController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("logins")
  async loginHistory(@Query("limit") limit?: string) {
    const take = Math.min(Number(limit ?? 20), 100);
    const actions = ["auth.login.success", "auth.login.failed", "auth.2fa.failed"];

    const logs = await this.prisma.auditLog.findMany({
      where: {
        action: { in: actions }
      },
      orderBy: { createdAt: "desc" },
      take
    });

    return logs.map((log: AuditLog) => ({
      id: log.id,
      action: log.action,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      createdAt: log.createdAt
    }));
  }
}
