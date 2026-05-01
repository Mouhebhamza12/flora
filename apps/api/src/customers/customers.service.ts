import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

type CustomerSummary = {
  phone: string;
  name: string;
  totalOrders: number;
  totalSpentCents: number;
  lastOrderAt: Date;
  lastOrderNumber: string;
  lastOrderStatus: string;
  wilaya: string | null;
  city: string | null;
};

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(q?: string) {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        phone: true,
        customerName: true,
        totalCents: true,
        orderNumber: true,
        status: true,
        wilaya: true,
        city: true,
        createdAt: true
      }
    });

    const map = new Map<string, CustomerSummary>();

    for (const order of orders) {
      const existing = map.get(order.phone);
      if (!existing) {
        map.set(order.phone, {
          phone: order.phone,
          name: order.customerName,
          totalOrders: 1,
          totalSpentCents: order.totalCents,
          lastOrderAt: order.createdAt,
          lastOrderNumber: order.orderNumber,
          lastOrderStatus: order.status,
          wilaya: order.wilaya ?? null,
          city: order.city ?? null
        });
        continue;
      }
      existing.totalOrders += 1;
      existing.totalSpentCents += order.totalCents;
    }

    let customers = Array.from(map.values());
    if (q) {
      const needle = q.toLowerCase();
      customers = customers.filter(
        (customer) =>
          customer.phone.toLowerCase().includes(needle) ||
          customer.name.toLowerCase().includes(needle)
      );
    }

    customers.sort(
      (a, b) => b.lastOrderAt.getTime() - a.lastOrderAt.getTime()
    );

    return customers;
  }
}
