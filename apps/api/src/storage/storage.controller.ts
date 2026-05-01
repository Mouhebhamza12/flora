import { Controller, Get, NotFoundException, Param, Res } from "@nestjs/common";
import type { Response } from "express";
import { promises as fs } from "fs";
import * as path from "path";
import { StorageService } from "./storage.service";

@Controller("storage")
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Get(":key(*)")
  async getFile(@Param("key") key: string, @Res() res: Response) {
    if (this.storage.getDriver() !== "local") {
      throw new NotFoundException("File not found");
    }

    const filePath = this.storage.resolveLocalPath(key);

    try {
      const stat = await fs.stat(filePath);
      if (!stat.isFile()) {
        throw new NotFoundException("File not found");
      }
    } catch {
      throw new NotFoundException("File not found");
    }

    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".png") {
      res.type("image/png");
    } else if (ext === ".webp") {
      res.type("image/webp");
    } else {
      res.type("image/jpeg");
    }

    return res.sendFile(filePath);
  }
}
