import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { AdminDashboardController } from "./admin-dashboard.controller";
import { DashboardService } from "./dashboard.service";

@Module({
  imports: [PrismaModule],
  controllers: [AdminDashboardController],
  providers: [DashboardService]
})
export class DashboardModule {}
