import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { StorageModule } from "../storage/storage.module";
import { AdminCustomRequestsController } from "./admin-custom-requests.controller";
import { CustomRequestsController } from "./custom-requests.controller";
import { CustomRequestsService } from "./custom-requests.service";

@Module({
  imports: [PrismaModule, StorageModule, AuditModule],
  controllers: [CustomRequestsController, AdminCustomRequestsController],
  providers: [CustomRequestsService]
})
export class CustomRequestsModule {}
