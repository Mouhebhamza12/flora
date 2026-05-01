import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { getPrimaryText, normalizeText } from "../common/utils/localized";
import { slugify } from "../common/utils/slugify";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) { }

  async listPublic() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { namePlain: "asc" }]
    });
  }

  async listAll() {
    return this.prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { namePlain: "asc" }]
    });
  }

  async getBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug }
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const baseName = getPrimaryText(dto.name, "category");
    const slug = slugify(dto.slug ?? baseName);

    return this.prisma.category.create({
      data: {
        slug,
        name: dto.name as Prisma.InputJsonValue,
        description: dto.description as Prisma.InputJsonValue | undefined,
        colorPalette: dto.colorPalette as Prisma.InputJsonValue | undefined,
        finishing: dto.finishing as Prisma.InputJsonValue | undefined,
        namePlain: normalizeText(baseName),
        isActive: dto.isActive ?? true,
        sortOrder: dto.sortOrder ?? 0
      }
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const data: Prisma.CategoryUpdateInput = {};

    if (dto.name) {
      const baseName = getPrimaryText(dto.name, "category");
      data.name = dto.name as Prisma.InputJsonValue;
      data.namePlain = normalizeText(baseName);
      data.slug = slugify(dto.slug ?? baseName);
    } else if (dto.slug) {
      data.slug = slugify(dto.slug);
    }

    if (dto.description !== undefined) {
      data.description = dto.description as Prisma.InputJsonValue;
    }

    if (dto.colorPalette !== undefined) {
      data.colorPalette = dto.colorPalette as Prisma.InputJsonValue;
    }

    if (dto.finishing !== undefined) {
      data.finishing = dto.finishing as Prisma.InputJsonValue;
    }

    if (dto.isActive !== undefined) {
      data.isActive = dto.isActive;
    }

    if (dto.sortOrder !== undefined) {
      data.sortOrder = dto.sortOrder;
    }

    return this.prisma.category.update({
      where: { id },
      data
    });
  }

  async remove(id: string) {
    return this.prisma.category.delete({ where: { id } });
  }
}
