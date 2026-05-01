import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateSettingsDto } from "./dto/update-settings.dto";

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    const settings = await this.prisma.settings.findFirst();
    if (settings) {
      return settings;
    }

    return this.prisma.settings.create({
      data: {
        defaultShippingFee: 0,
        defaultShippingFeeBureau: 0,
        shippingFees: { default: 0 },
        shippingFeesBureau: { default: 0 },
        codEnabled: true
      }
    });
  }

  async update(dto: UpdateSettingsDto) {
    const settings = await this.prisma.settings.findFirst();
    if (!settings) {
      return this.prisma.settings.create({
        data: {
          defaultShippingFee: dto.defaultShippingFee ?? 0,
          defaultShippingFeeBureau: dto.defaultShippingFeeBureau ?? 0,
          shippingFees: dto.shippingFees ?? { default: 0 },
          shippingFeesBureau: dto.shippingFeesBureau ?? { default: 0 },
          contactEmail: dto.contactEmail,
          contactPhone: dto.contactPhone,
          whatsapp: dto.whatsapp,
          socials: dto.socials,
          codEnabled: dto.codEnabled ?? true
        }
      });
    }

    return this.prisma.settings.update({
      where: { id: settings.id },
      data: {
        defaultShippingFee: dto.defaultShippingFee,
        defaultShippingFeeBureau: dto.defaultShippingFeeBureau,
        shippingFees: dto.shippingFees as unknown as object,
        shippingFeesBureau: dto.shippingFeesBureau as unknown as object,
        contactEmail: dto.contactEmail,
        contactPhone: dto.contactPhone,
        whatsapp: dto.whatsapp,
        socials: dto.socials as unknown as object,
        codEnabled: dto.codEnabled
      }
    });
  }
}
