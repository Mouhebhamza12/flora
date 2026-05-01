import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuditModule } from "../audit/audit.module";
import { PrismaModule } from "../prisma/prisma.module";
import { AdminPortalGuard } from "../common/guards/admin-portal.guard";
import { AdminProfileController } from "./admin-profile.controller";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./jwt.strategy";

@Module({
  imports: [PrismaModule, AuditModule, PassportModule, JwtModule.register({})],
  controllers: [AuthController, AdminProfileController],
  providers: [AuthService, JwtStrategy, AdminPortalGuard]
})
export class AuthModule {}
