import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePageDto } from "./dto/create-page.dto";
import { UpdatePageDto } from "./dto/update-page.dto";

@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublic(slug: string) {
    const page = await this.prisma.page.findFirst({
      where: { slug, status: "PUBLISHED" }
    });

    if (!page) {
      throw new NotFoundException("Page not found");
    }

    return page;
  }

  async listAll() {
    return this.prisma.page.findMany({ orderBy: { updatedAt: "desc" } });
  }

  async create(dto: CreatePageDto) {
    return this.prisma.page.create({
      data: {
        slug: dto.slug,
        title: dto.title as Prisma.InputJsonValue,
        content: dto.content as Prisma.InputJsonValue,
        status: dto.status ?? "DRAFT"
      }
    });
  }

  async update(id: string, dto: UpdatePageDto) {
    return this.prisma.page.update({
      where: { id },
      data: {
        slug: dto.slug,
        title: dto.title as Prisma.InputJsonValue | undefined,
        content: dto.content as Prisma.InputJsonValue | undefined,
        status: dto.status
      }
    });
  }

  async remove(id: string) {
    return this.prisma.page.delete({ where: { id } });
  }
}
