import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Request } from "express";
import { AdminPortalGuard } from "../common/guards/admin-portal.guard";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RefreshDto } from "./dto/refresh.dto";
import { TwoFactorConfirmDto } from "./dto/two-factor.dto";

type RequestWithUser = Request & { user: { adminId: string; email: string } };

@Controller("admin/auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(AdminPortalGuard)
  @Post("login")
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.authService.login(dto, {
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseGuards(AdminPortalGuard)
  @Post("2fa/confirm")
  confirmTwoFactor(@Body() dto: TwoFactorConfirmDto, @Req() req: Request) {
    return this.authService.confirmTwoFactor(dto, {
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseGuards(AdminPortalGuard)
  @Post("refresh")
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post("logout")
  logout(@Req() req: RequestWithUser) {
    return this.authService.logout(req.user.adminId);
  }
}
