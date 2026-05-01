import { Module } from "@nestjs/common";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { AdminPagesController } from "./admin-pages.controller";
import { PagesController } from "./pages.controller";
import { PagesService } from "./pages.service";

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [PagesController, AdminPagesController],
  providers: [PagesService]
})
export class PagesModule {}
