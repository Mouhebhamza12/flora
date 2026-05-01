import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { StorageService } from "../storage/storage.service";
import { generateOrderNumber } from "../common/utils/order-number";
import { CreateCustomRequestDto } from "./dto/create-custom-request.dto";
import { UpdateCustomRequestDto } from "./dto/update-custom-request.dto";
import { ConvertCustomRequestDto } from "./dto/convert-custom-request.dto";

@Injectable()
export class CustomRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly config: ConfigService
  ) {}

  async create(dto: CreateCustomRequestDto, files: Express.Multer.File[]) {
    if (dto.honeypot) {
      throw new BadRequestException("Invalid request");
    }

    this.ensureHuman(dto.formStartedAt);

    const deliveryType = dto.deliveryType ?? "HOME";
    if (deliveryType === "HOME" && !dto.address) {
      throw new BadRequestException("Address required");
    }
    if (deliveryType === "BUREAU" && !dto.bureauName) {
      throw new BadRequestException("Bureau name required");
    }

    const maxPerHour = Number(
      this.config.get<string>("MAX_CUSTOM_REQUESTS_PER_HOUR") ?? 10
    );
    const recentCount = await this.prisma.customRequest.count({
      where: {
        phone: dto.phone,
        createdAt: {
          gte: new Date(Date.now() - 60 * 60 * 1000)
        }
      }
    });

    if (recentCount >= maxPerHour) {
      throw new HttpException("Too many requests", HttpStatus.TOO_MANY_REQUESTS);
    }

    const request = await this.prisma.customRequest.create({
      data: {
        customerName: dto.fullName,
        phone: dto.phone,
        deliveryType,
        bureauName: deliveryType === "BUREAU" ? dto.bureauName : null,
        occasion: dto.occasion,
        colors: dto.colors,
        budgetMin: dto.budgetMin,
        budgetMax: dto.budgetMax,
        neededByDate: dto.neededByDate ? new Date(dto.neededByDate) : undefined,
        description: dto.description,
        address: deliveryType === "HOME" ? dto.address : null,
        wilaya: dto.wilaya,
        city: dto.city
      }
    });

    if (files && files.length) {
      const uploads = await Promise.all(
        files.map(async (file) => {
          const extension = file.originalname.split(".").pop() ?? "jpg";
          const key = `custom-requests/${request.id}/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2)}.${extension}`;
          await this.storage.upload(key, file.buffer, file.mimetype);
          return { key };
        })
      );

      await this.prisma.customRequestImage.createMany({
        data: uploads.map((upload) => ({
          requestId: request.id,
          key: upload.key
        }))
      });
    }

    return { ok: true, id: request.id };
  }

  async listAll() {
    return this.prisma.customRequest.findMany({
      include: { images: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async update(id: string, dto: UpdateCustomRequestDto) {
    return this.prisma.customRequest.update({
      where: { id },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes
      }
    });
  }

  async convertToOrder(id: string, dto: ConvertCustomRequestDto) {
    const request = await this.prisma.customRequest.findUnique({
      where: { id }
    });

    if (!request) {
      throw new NotFoundException("Custom request not found");
    }

    const deliveryType = dto.deliveryType ?? request.deliveryType ?? "HOME";
    if (deliveryType === "HOME" && !dto.address) {
      throw new BadRequestException("Address required");
    }
    if (deliveryType === "BUREAU" && !dto.bureauName) {
      throw new BadRequestException("Bureau name required");
    }

    const settings = await this.getSettings();
    const shippingFee = this.resolveShippingFee(settings, dto.wilaya, deliveryType);

    const order = await this.prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        deliveryType,
        customerName: request.customerName,
        phone: request.phone,
        address: deliveryType === "HOME" ? dto.address : null,
        bureauName: deliveryType === "BUREAU" ? dto.bureauName : null,
        wilaya: dto.wilaya,
        city: dto.city,
        note: request.description,
        currency: "DZD",
        subtotalCents: dto.priceCents,
        shippingFeeCents: shippingFee,
        totalCents: dto.priceCents + shippingFee,
        items: {
          create: [
            {
              productName: "Custom bouquet",
              unitPrice: dto.priceCents,
              quantity: 1
            }
          ]
        }
      }
    });

    await this.prisma.customRequest.update({
      where: { id },
      data: {
        status: "CONVERTED",
        convertedOrderId: order.id
      }
    });

    return order;
  }

  private async getSettings() {
    const settings = await this.prisma.settings.findFirst();
    if (!settings) {
      return {
        defaultShippingFee: 0,
        defaultShippingFeeBureau: 0,
        shippingFees: null,
        shippingFeesBureau: null
      };
    }
    return settings;
  }

  private resolveShippingFee(
    settings: {
      defaultShippingFee: number;
      defaultShippingFeeBureau?: number | null;
      shippingFees?: unknown;
      shippingFeesBureau?: unknown;
    },
    wilaya: string,
    deliveryType: "HOME" | "BUREAU"
  ) {
    const feeMap =
      deliveryType === "BUREAU"
        ? (settings.shippingFeesBureau as Record<string, number> | null | undefined)
        : (settings.shippingFees as Record<string, number> | null | undefined);

    const fee = feeMap ? feeMap[wilaya] : undefined;
    if (typeof fee !== "number" || fee <= 0) {
      throw new BadRequestException("Shipping fee not configured for this wilaya");
    }

    return fee;
  }

  private ensureHuman(formStartedAt?: number) {
    if (!formStartedAt) return;
    const minMs = Number(this.config.get<string>("MIN_FORM_TIME_MS") ?? 1200);
    if (Date.now() - formStartedAt < minMs) {
      throw new BadRequestException("Invalid request");
    }
  }
}
