import { Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { createHash } from "crypto";
import { authenticator } from "otplib";
import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";
import { parseDuration } from "../common/utils/parse-duration";
import { LoginDto } from "./dto/login.dto";
import { TwoFactorConfirmDto } from "./dto/two-factor.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";

type JwtPayload = { sub: string; email: string; role: string };
type TwoFactorPayload = { sub: string; email: string; role: string; type: "2fa" };

type TokenPair = { accessToken: string; refreshToken: string; refreshExpiresAt: Date };

authenticator.options = {
  digits: 6,
  step: 30,
  window: 1
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService
  ) {}

  async login(dto: LoginDto, meta?: { ipAddress?: string; userAgent?: string }) {
    const email = dto.email.toLowerCase();
    const admin = await this.prisma.adminUser.findUnique({
      where: { email }
    });

    if (!admin || !admin.isActive) {
      await this.audit.log({
        action: "auth.login.failed",
        entity: "admin_user",
        entityId: admin?.id,
        metadata: { email },
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
      await this.audit.log({
        action: "auth.login.locked",
        entity: "admin_user",
        entityId: admin.id,
        metadata: { email, lockedUntil: admin.lockedUntil.toISOString() },
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent
      });
      throw new UnauthorizedException("Account locked");
    }

    const valid = await argon2.verify(admin.passwordHash, dto.password);
    if (!valid) {
      const maxAttempts = Number(this.config.get<string>("LOGIN_MAX_ATTEMPTS") ?? 5);
      const lockMinutes = Number(this.config.get<string>("LOGIN_LOCK_MINUTES") ?? 15);
      const nextAttempts = admin.failedLoginAttempts + 1;
      const lockedUntil =
        nextAttempts >= maxAttempts
          ? new Date(Date.now() + lockMinutes * 60 * 1000)
          : null;

      await this.prisma.adminUser.update({
        where: { id: admin.id },
        data: {
          failedLoginAttempts: nextAttempts,
          lockedUntil
        }
      });

      await this.audit.log({
        action: "auth.login.failed",
        entity: "admin_user",
        entityId: admin.id,
        metadata: { email, attempts: nextAttempts },
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent
      });

      throw new UnauthorizedException("Invalid credentials");
    }

    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { failedLoginAttempts: 0, lockedUntil: null }
    });

    if (admin.twoFactorEnabled) {
      const code = dto.twoFactorCode?.replace(/\s+/g, "");
      if (!code) {
        throw new UnauthorizedException("Two-factor code required");
      }

      const secret = admin.twoFactorSecret ?? "";
      const isValid = secret ? authenticator.check(code, secret) : false;
      if (!isValid) {
        await this.audit.log({
          action: "auth.2fa.failed",
          entity: "admin_user",
          entityId: admin.id,
          ipAddress: meta?.ipAddress,
          userAgent: meta?.userAgent
        });
        throw new UnauthorizedException("Invalid two-factor code");
      }
    } else {
      const secret = await this.ensureTwoFactorSecret(admin.id, admin.twoFactorSecret);
      const issuer = this.config.get<string>("TWO_FACTOR_ISSUER") ?? "Flora Admin";
      const otpauthUrl = authenticator.keyuri(admin.email, issuer, secret);
      const setupToken = await this.signTwoFactorToken(admin.id, admin.email, admin.role);

      await this.audit.log({
        action: "auth.2fa.setup.required",
        entity: "admin_user",
        entityId: admin.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent
      });

      return { setupRequired: true, setupToken, otpauthUrl, secret };
    }

    const tokens = await this.signTokens(admin.id, admin.email, admin.role);
    await this.storeRefreshToken(admin.id, tokens.refreshToken, tokens.refreshExpiresAt);

    await this.audit.log({
      action: "auth.login.success",
      entity: "admin_user",
      entityId: admin.id,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent
    });

    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  }

  async confirmTwoFactor(
    dto: TwoFactorConfirmDto,
    meta?: { ipAddress?: string; userAgent?: string }
  ) {
    let payload: TwoFactorPayload;
    const twoFactorSecret = this.getTwoFactorJwtSecret();
    try {
      payload = await this.jwt.verifyAsync<TwoFactorPayload>(dto.setupToken, {
        secret: twoFactorSecret
      });
    } catch {
      throw new UnauthorizedException("Invalid setup token");
    }

    if (payload.type !== "2fa") {
      throw new UnauthorizedException("Invalid setup token");
    }

    const admin = await this.prisma.adminUser.findUnique({
      where: { id: payload.sub }
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException("Invalid setup token");
    }

    const secret = admin.twoFactorSecret ?? "";
    const code = dto.code.replace(/\s+/g, "");
    const isValid = secret ? authenticator.check(code, secret) : false;
    if (!isValid) {
      await this.audit.log({
        action: "auth.2fa.failed",
        entity: "admin_user",
        entityId: admin.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent
      });
      throw new UnauthorizedException("Invalid two-factor code");
    }

    if (!admin.twoFactorEnabled) {
      await this.prisma.adminUser.update({
        where: { id: admin.id },
        data: { twoFactorEnabled: true }
      });
    }

    const tokens = await this.signTokens(admin.id, admin.email, admin.role);
    await this.storeRefreshToken(admin.id, tokens.refreshToken, tokens.refreshExpiresAt);

    await this.audit.log({
      action: "auth.2fa.enabled",
      entity: "admin_user",
      entityId: admin.id,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent
    });

    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  }

  async refresh(refreshToken: string) {
    const refreshSecret = this.requireConfig("JWT_REFRESH_SECRET");
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: refreshSecret
      });
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const tokenHash = this.hashToken(refreshToken);
    const existing = await this.prisma.refreshToken.findFirst({
      where: {
        adminId: payload.sub,
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() }
      }
    });

    if (!existing) {
      throw new UnauthorizedException("Refresh token not found");
    }

    await this.prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() }
    });

    const admin = await this.prisma.adminUser.findUnique({
      where: { id: payload.sub }
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const tokens = await this.signTokens(admin.id, admin.email, admin.role);
    await this.storeRefreshToken(admin.id, tokens.refreshToken, tokens.refreshExpiresAt);
    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  }

  async logout(adminId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { adminId, revokedAt: null },
      data: { revokedAt: new Date() }
    });

    return { ok: true };
  }

  async getProfile(adminId: string) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: adminId }
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException("Invalid session");
    }

    return {
      id: admin.id,
      name: this.config.get<string>("ADMIN_NAME") ?? "Nada",
      email: admin.email,
      role: admin.role,
      twoFactorEnabled: admin.twoFactorEnabled,
      createdAt: admin.createdAt
    };
  }

  async changePassword(adminId: string, dto: ChangePasswordDto) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: adminId }
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException("Invalid session");
    }

    const isValid = await argon2.verify(admin.passwordHash, dto.currentPassword);
    if (!isValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const nextHash = await argon2.hash(dto.newPassword);
    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { passwordHash: nextHash }
    });

    await this.prisma.refreshToken.updateMany({
      where: { adminId, revokedAt: null },
      data: { revokedAt: new Date() }
    });

    await this.audit.log({
      action: "auth.password.changed",
      entity: "admin_user",
      entityId: admin.id
    });

    return { ok: true };
  }

  private async signTokens(adminId: string, email: string, role: string): Promise<TokenPair> {
    const accessSecret = this.requireConfig("JWT_ACCESS_SECRET");
    const refreshSecret = this.requireConfig("JWT_REFRESH_SECRET");
    const accessTtl = this.config.get<string>("JWT_ACCESS_TTL") ?? "15m";
    const refreshTtl = this.config.get<string>("JWT_REFRESH_TTL") ?? "7d";
    const refreshExpiresAt = new Date(
      Date.now() + parseDuration(refreshTtl, 7 * 24 * 60 * 60 * 1000)
    );

    const payload: JwtPayload = { sub: adminId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, { secret: accessSecret, expiresIn: accessTtl }),
      this.jwt.signAsync(payload, {
        secret: refreshSecret,
        expiresIn: refreshTtl
      })
    ]);

    return { accessToken, refreshToken, refreshExpiresAt };
  }

  private async signTwoFactorToken(adminId: string, email: string, role: string) {
    const secret = this.getTwoFactorJwtSecret();
    const ttl = this.config.get<string>("JWT_2FA_TTL") ?? "10m";
    const payload: TwoFactorPayload = { sub: adminId, email, role, type: "2fa" };
    return this.jwt.signAsync(payload, { secret, expiresIn: ttl });
  }

  private async ensureTwoFactorSecret(adminId: string, existingSecret?: string | null) {
    if (existingSecret) {
      return existingSecret;
    }

    const secret = authenticator.generateSecret();
    await this.prisma.adminUser.update({
      where: { id: adminId },
      data: { twoFactorSecret: secret }
    });
    return secret;
  }

  private async storeRefreshToken(
    adminId: string,
    refreshToken: string,
    expiresAt: Date
  ) {
    const tokenHash = this.hashToken(refreshToken);
    await this.prisma.refreshToken.create({
      data: { adminId, tokenHash, expiresAt }
    });
  }

  private hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }

  private requireConfig(key: string) {
    const value = this.config.get<string>(key);
    if (!value) {
      throw new InternalServerErrorException(`${key} not configured`);
    }
    return value;
  }

  private getTwoFactorJwtSecret() {
    return this.config.get<string>("JWT_2FA_SECRET") ?? this.requireConfig("JWT_ACCESS_SECRET");
  }
}
