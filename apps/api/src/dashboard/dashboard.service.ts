import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async getOverview() {
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startWeek = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
    const lowStockThreshold = Number(
      this.config.get<string>("LOW_STOCK_THRESHOLD") ?? 3
    );

    const [
      ordersToday,
      ordersWeek,
      ordersByStatus,
      requestsToday,
      requestsWeek,
      lowStock,
      recentOrders
    ] = await Promise.all([
      this.prisma.order.count({ where: { createdAt: { gte: startToday } } }),
      this.prisma.order.count({ where: { createdAt: { gte: startWeek } } }),
      this.prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true }
      }),
      this.prisma.customRequest.count({ where: { createdAt: { gte: startToday } } }),
      this.prisma.customRequest.count({ where: { createdAt: { gte: startWeek } } }),
      this.prisma.product.findMany({
        where: {
          stock: { lte: lowStockThreshold },
          isPublished: true,
          isAvailable: true
        },
        orderBy: { stock: "asc" },
        take: 8,
        select: { id: true, name: true, slug: true, stock: true }
      }),
      this.prisma.order.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          status: true,
          totalCents: true,
          currency: true,
          createdAt: true
        }
      })
    ]);

    const statusCounts = ordersByStatus.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.status] = item._count._all;
        return acc;
      },
      {}
    );

    return {
      ordersToday,
      ordersWeek,
      ordersByStatus: statusCounts,
      requestsToday,
      requestsWeek,
      lowStock,
      recentOrders
    };
  }
}
