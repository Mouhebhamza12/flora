import { Type } from "class-transformer";
import { IsEnum, IsOptional, IsString, ValidateNested } from "class-validator";
import { PageStatus } from "@prisma/client";
import { LocalizedStringDto } from "../../common/dto/localized-string.dto";

export class CreatePageDto {
  @IsString()
  slug!: string;

  @ValidateNested()
  @Type(() => LocalizedStringDto)
  title!: LocalizedStringDto;

  @ValidateNested()
  @Type(() => LocalizedStringDto)
  content!: LocalizedStringDto;

  @IsOptional()
  @IsEnum(PageStatus)
  status?: PageStatus;
}
