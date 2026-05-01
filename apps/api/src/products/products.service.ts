import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { getPrimaryText, normalizeText } from "../common/utils/localized";
import { slugify } from "../common/utils/slugify";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) { }

  async listPublic(filters: {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    tag?: string;
    page?: number;
    pageSize?: number;
  }) {
    const where: Prisma.ProductWhereInput = { isPublished: true };

    if (filters.search) {
      where.namePlain = {
        contains: normalizeText(filters.search),
        mode: "insensitive"
      };
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: Prisma.IntFilter = {};
      if (filters.minPrice !== undefined) priceFilter.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) priceFilter.lte = filters.maxPrice;
      where.priceCents = priceFilter;
    }

    if (filters.category) {
      where.category = {
        slug: filters.category
      };
    }

    if (filters.tag) {
      where.tags = {
        some: {
          tag: { slug: filters.tag }
        }
      };
    }

    const pageSize = filters.pageSize ?? 12;
    const page = filters.page ?? 1;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: true,
          images: { orderBy: { position: "asc" } },
          tags: { include: { tag: true } }
        },
        orderBy: { createdAt: "desc" },
        take: pageSize,
        skip
      }),
      this.prisma.product.count({ where })
    ]);

    return {
      items,
      page,
      pageSize,
      total
    };
  }

  async listAll() {
    return this.prisma.product.findMany({
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
        tags: { include: { tag: true } }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async getBySlug(slug: string, includeDrafts = false) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
        tags: { include: { tag: true } }
      }
    });

    if (!product || (!includeDrafts && !product.isPublished)) {
      throw new NotFoundException("Product not found");
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    if (dto.priceCents < 0) {
      throw new BadRequestException("Price must be positive");
    }

    const baseName = getPrimaryText(dto.name, "product");
    const slug = slugify(dto.slug ?? baseName);
    const tagIds = dto.tags?.length ? await this.upsertTags(dto.tags) : [];

    return this.prisma.product.create({
      data: {
        slug,
        name: dto.name as Prisma.InputJsonValue,
        description: dto.description as Prisma.InputJsonValue | undefined,
        colorPalette: dto.colorPalette as Prisma.InputJsonValue | undefined,
        finishing: dto.finishing as Prisma.InputJsonValue | undefined,
        deliveryNote: dto.deliveryNote,
        namePlain: normalizeText(baseName),
        priceCents: dto.priceCents,
        currency: dto.currency ?? "DZD",
        isPublished: dto.isPublished ?? true,
        isAvailable: dto.isAvailable ?? true,
        stock: dto.stock ?? 0,
        category: dto.categoryId ? { connect: { id: dto.categoryId } } : undefined,
        tags: tagIds.length
          ? {
            create: tagIds.map((tagId) => ({ tagId }))
          }
          : undefined
      }
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const data: Prisma.ProductUpdateInput = {};

    if (dto.name) {
      const baseName = getPrimaryText(dto.name, "product");
      data.name = dto.name as Prisma.InputJsonValue;
      data.namePlain = normalizeText(baseName);
      data.slug = slugify(dto.slug ?? baseName);
    } else if (dto.slug) {
      data.slug = slugify(dto.slug);
    }

    if (dto.description !== undefined) {
      data.description = dto.description as Prisma.InputJsonValue;
    }

    if (dto.colorPalette !== undefined)
      data.colorPalette = dto.colorPalette as Prisma.InputJsonValue;
    if (dto.finishing !== undefined)
      data.finishing = dto.finishing as Prisma.InputJsonValue;
    if (dto.deliveryNote !== undefined) data.deliveryNote = dto.deliveryNote;

    if (dto.priceCents !== undefined) data.priceCents = dto.priceCents;
    if (dto.currency !== undefined) data.currency = dto.currency;
    if (dto.isPublished !== undefined) data.isPublished = dto.isPublished;
    if (dto.isAvailable !== undefined) data.isAvailable = dto.isAvailable;
    if (dto.stock !== undefined) data.stock = dto.stock;

    if (dto.categoryId !== undefined) {
      data.category = dto.categoryId
        ? { connect: { id: dto.categoryId } }
        : { disconnect: true };
    }

    const updated = await this.prisma.product.update({ where: { id }, data });

    if (dto.tags) {
      const tagIds = await this.upsertTags(dto.tags);
      await this.prisma.productTag.deleteMany({ where: { productId: id } });
      if (tagIds.length) {
        await this.prisma.productTag.createMany({
          data: tagIds.map((tagId) => ({ productId: id, tagId }))
        });
      }
    }

    return updated;
  }

  async remove(id: string) {
    return this.prisma.product.delete({ where: { id } });
  }

  private async upsertTags(tags: string[]) {
    const tagIds: string[] = [];

    for (const name of tags) {
      const slug = slugify(name);
      const tag = await this.prisma.tag.upsert({
        where: { slug },
        update: { name, namePlain: normalizeText(name) },
        create: { slug, name, namePlain: normalizeText(name) }
      });
      tagIds.push(tag.id);
    }

    return tagIds;
  }
}
