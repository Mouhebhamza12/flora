import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: {
    action: string;
    entity?: string;
    entityId?: string;
    adminId?: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const metadata =
      params.metadata === undefined
        ? undefined
        : (params.metadata as Prisma.InputJsonValue);

    return this.prisma.auditLog.create({
      data: {
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        adminId: params.adminId,
        metadata,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent
      }
    });
  }
}
