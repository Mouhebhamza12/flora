import { Controller, Get, Param, Query } from "@nestjs/common";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(
    @Query("search") search?: string,
    @Query("category") category?: string,
    @Query("minPrice") minPrice?: string,
    @Query("maxPrice") maxPrice?: string,
    @Query("tag") tag?: string,
    @Query("page") page?: string
  ) {
    return this.products.listPublic({
      search,
      category,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      tag,
      page: page ? Number(page) : undefined
    });
  }

  @Get(":slug")
  getBySlug(@Param("slug") slug: string) {
    return this.products.getBySlug(slug);
  }
}