import { Controller, Get, Param } from "@nestjs/common";
import { PagesService } from "./pages.service";

@Controller("pages")
export class PagesController {
  constructor(private readonly pages: PagesService) {}

  @Get(":slug")
  getBySlug(@Param("slug") slug: string) {
    return this.pages.getPublic(slug);
  }
}