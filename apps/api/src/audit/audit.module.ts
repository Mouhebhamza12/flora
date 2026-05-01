import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { AdminAuditController } from "./admin-audit.controller";
import { AuditService } from "./audit.service";

@Module({
  imports: [PrismaModule],
  controllers: [AdminAuditController],
  providers: [AuditService],
  exports: [AuditService]
})
export class AuditModule {}
