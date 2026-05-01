import { Controller, Get, UseGuards } from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { DashboardService } from "./dashboard.service";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/dashboard")
export class AdminDashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  getOverview() {
    return this.dashboard.getOverview();
  }
}
