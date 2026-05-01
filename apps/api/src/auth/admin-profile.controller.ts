import { Body, Controller, Get, Patch, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { AuthService } from "./auth.service";
import { ChangePasswordDto } from "./dto/change-password.dto";

type RequestWithUser = Request & { user: { adminId: string } };

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/profile")
export class AdminProfileController {
  constructor(private readonly auth: AuthService) {}

  @Get()
  getProfile(@Req() req: RequestWithUser) {
    return this.auth.getProfile(req.user.adminId);
  }

  @Patch("password")
  changePassword(@Req() req: RequestWithUser, @Body() dto: ChangePasswordDto) {
    return this.auth.changePassword(req.user.adminId, dto);
  }
}
