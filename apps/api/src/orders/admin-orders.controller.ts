import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Query,
  Req,
  UseGuards
} from "@nestjs/common";
import { Request } from "express";
import { AuditService } from "../audit/audit.service";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { OrdersService } from "./orders.service";
import { UpdateOrderDto } from "./dto/update-order.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/orders")
export class AdminOrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly audit: AuditService
  ) {}

  @Get()
  list(
    @Query("status") status?: string,
    @Query("page") page?: string,
    @Query("q") q?: string,
    @Query("from") from?: string,
    @Query("to") to?: string,
    @Query("wilaya") wilaya?: string
  ) {
    return this.orders.listAll({
      status,
      page: page ? Number(page) : undefined,
      q,
      from,
      to,
      wilaya
    });
  }

  @Get("export.csv")
  @Header("Content-Type", "text/csv")
  async export() {
    const csv = await this.orders.exportCsv();
    return csv;
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.orders.getByIdOrNumber(id);
  }

  @Patch(":id")
  async update(@Param("id") id: string, @Body() dto: UpdateOrderDto, @Req() req: Request) {
    const order = await this.orders.update(id, dto);
    await this.audit.log({
      action: "order.update",
      entity: "order",
      entityId: id,
      adminId: (req.user as { adminId?: string })?.adminId,
      metadata: { ...dto },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] as string | undefined
    });
    return order;
  }
}
