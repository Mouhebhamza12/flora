import { IsIn, IsInt, IsOptional, IsString, Min, MinLength } from "class-validator";

export class ConvertCustomRequestDto {
  @IsOptional()
  @IsIn(["HOME", "BUREAU"])
  @IsString()
  deliveryType?: "HOME" | "BUREAU";

  @IsOptional()
  @IsString()
  bureauName?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  address?: string;

  @IsString()
  @MinLength(2)
  wilaya!: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsInt()
  @Min(0)
  priceCents!: number;
}
