import { Type } from "class-transformer";
import { IsBoolean, IsInt, IsOptional, IsString, Min, ValidateNested } from "class-validator";
import { LocalizedStringDto } from "../../common/dto/localized-string.dto";

export class UpdateCategoryDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => LocalizedStringDto)
  name?: LocalizedStringDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => LocalizedStringDto)
  description?: LocalizedStringDto;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => LocalizedStringDto)
  colorPalette?: LocalizedStringDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => LocalizedStringDto)
  finishing?: LocalizedStringDto;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
