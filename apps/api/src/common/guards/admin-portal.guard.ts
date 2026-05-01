import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash, timingSafeEqual } from "crypto";

function safeEquals(a: string, b: string) {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

@Injectable()
export class AdminPortalGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.config.get<string>("ADMIN_PORTAL_KEY");
    if (!expected) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const key =
      (request.headers["x-admin-portal-key"] as string | undefined) ?? "";
    return safeEquals(key, expected);
  }
}
