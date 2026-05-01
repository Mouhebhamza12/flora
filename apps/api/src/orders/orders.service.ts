import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { generateOrderNumber } from "../common/utils/order-number";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async create(dto: CreateOrderDto, clientIp?: string) {
    if (dto.honeypot) {
      throw new BadRequestException("Invalid request");
    }

    this.ensureHuman(dto.formStartedAt);

    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException("Order items required");
    }

    const deliveryType = dto.deliveryType ?? "HOME";
    if (deliveryType === "HOME" && !dto.address) {
      throw new BadRequestException("Address required");
    }
    if (deliveryType === "BUREAU" && !dto.bureauName) {
      throw new BadRequestException("Bureau name required");
    }

    const productIds = dto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: {
        id: { in: productIds },
        isPublished: true,
        isAvailable: true
      }
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException("One or more products unavailable");
    }

    const productMap = new Map(products.map((product) => [product.id, product]));

    const subtotal = dto.items.reduce((sum, item) => {
      const product = productMap.get(item.productId);
      if (!product) return sum;
      return sum + product.priceCents * item.quantity;
    }, 0);

    const settings = await this.getSettings();
    const shippingFee = this.resolveShippingFee(settings, dto.wilaya, deliveryType);
    const total = subtotal + shippingFee;

    const recentCount = await this.prisma.order.count({
      where: {
        phone: dto.phone,
        createdAt: {
          gte: new Date(Date.now() - 60 * 60 * 1000)
        }
      }
    });
    const recentIpCount =
      clientIp && clientIp !== "::1"
        ? await this.prisma.order.count({
            where: {
              ipAddress: clientIp,
              createdAt: {
                gte: new Date(Date.now() - 60 * 60 * 1000)
              }
            }
          })
        : 0;

    const maxPerHour = Number(this.config.get<string>("MAX_ORDERS_PER_HOUR") ?? 20);
    if (recentCount >= maxPerHour || recentIpCount >= maxPerHour) {
      throw new HttpException("Too many orders", HttpStatus.TOO_MANY_REQUESTS);
    }

    const order = await this.prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName: dto.fullName,
        phone: dto.phone,
        deliveryType,
        address: deliveryType === "HOME" ? dto.address : null,
        bureauName: deliveryType === "BUREAU" ? dto.bureauName : null,
        wilaya: dto.wilaya,
        city: dto.city,
        note: dto.note,
        currency: "DZD",
        subtotalCents: subtotal,
        shippingFeeCents: shippingFee,
        totalCents: total,
        ipAddress: clientIp,
        isSuspicious: recentCount >= 3 || recentIpCount >= 3,
        items: {
          create: dto.items.map((item) => {
            const product = productMap.get(item.productId);
            return {
              productId: product?.id ?? null,
              productName: product?.namePlain ?? "Custom item",
              unitPrice: product?.priceCents ?? 0,
              quantity: item.quantity
            };
          })
        }
      },
      include: { items: true }
    });

    return {
      orderNumber: order.orderNumber,
      subtotalCents: order.subtotalCents,
      shippingFeeCents: order.shippingFeeCents,
      totalCents: order.totalCents,
      currency: order.currency,
      items: order.items
    };
  }

  async listAll(filters: {
    status?: string;
    page?: number;
    pageSize?: number;
    q?: string;
    from?: string;
    to?: string;
    wilaya?: string;
  }) {
    const pageSize = filters.pageSize ?? 20;
    const page = filters.page ?? 1;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};

    if (filters.status) {
      where.status = filters.status as never;
    }

    if (filters.q) {
      const q = filters.q.trim();
      if (q) {
        where.OR = [
          { orderNumber: { contains: q, mode: "insensitive" } },
          { customerName: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } }
        ];
      }
    }

    if (filters.wilaya) {
      const wilaya = filters.wilaya.trim();
      if (wilaya) {
        where.wilaya = { contains: wilaya, mode: "insensitive" };
      }
    }

    if (filters.from || filters.to) {
      const createdAt: Record<string, Date> = {};
      if (filters.from) {
        const fromDate = new Date(filters.from);
        if (!Number.isNaN(fromDate.getTime())) {
          if (filters.from.length === 10) {
            fromDate.setHours(0, 0, 0, 0);
          }
          createdAt.gte = fromDate;
        }
      }
      if (filters.to) {
        const toDate = new Date(filters.to);
        if (!Number.isNaN(toDate.getTime())) {
          if (filters.to.length === 10) {
            toDate.setHours(23, 59, 59, 999);
          }
          createdAt.lte = toDate;
        }
      }
      if (Object.keys(createdAt).length) {
        where.createdAt = createdAt;
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: pageSize,
        skip
      }),
      this.prisma.order.count({ where })
    ]);

    return { items, page, pageSize, total };
  }

  async getByIdOrNumber(id: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }]
      },
      include: { items: true }
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return order;
  }

  async update(id: string, dto: UpdateOrderDto) {
    return this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes,
        zrTrackingRef: dto.zrTrackingRef,
        isSuspicious: dto.isSuspicious
      }
    });
  }

  async exportCsv() {
    const orders = await this.prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });

    const headers = [
      "orderNumber",
      "status",
      "customerName",
      "phone",
      "wilaya",
      "city",
      "address",
      "subtotal",
      "shippingFee",
      "total",
      "createdAt"
    ];

    const lines = [headers.join(",")];

    for (const order of orders) {
      lines.push(
        [
          this.escapeCsvCell(order.orderNumber),
          this.escapeCsvCell(order.status),
          this.escapeCsvCell(order.customerName),
          this.escapeCsvCell(order.phone),
          this.escapeCsvCell(order.wilaya),
          this.escapeCsvCell(order.city ?? ""),
          this.escapeCsvCell(order.address ?? ""),
          this.escapeCsvCell(order.subtotalCents),
          this.escapeCsvCell(order.shippingFeeCents),
          this.escapeCsvCell(order.totalCents),
          this.escapeCsvCell(order.createdAt.toISOString())
        ].join(",")
      );
    }

    return lines.join("\n");
  }

  private escapeCsvCell(value: unknown) {
    const raw = String(value ?? "");
    const withoutNewlines = raw.replace(/[\r\n]+/g, " ");
    const formulaSafe = /^[=+\-@]/.test(withoutNewlines)
      ? `'${withoutNewlines}`
      : withoutNewlines;

    const escaped = formulaSafe.replace(/"/g, '""');
    return /[",\r\n]/.test(escaped) ? `"${escaped}"` : escaped;
  }

  private ensureHuman(formStartedAt?: number) {
    if (!formStartedAt) return;
    const minMs = Number(this.config.get<string>("MIN_FORM_TIME_MS") ?? 1200);
    if (Date.now() - formStartedAt < minMs) {
      throw new BadRequestException("Invalid request");
    }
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
}
