import { Type } from "class-transformer";
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength
} from "class-validator";

export class CreateCustomRequestDto {
  @IsString()
  @MinLength(2)
  fullName!: string;

  @IsString()
  @MinLength(6)
  phone!: string;

  @IsOptional()
  @IsIn(["HOME", "BUREAU"])
  @IsString()
  deliveryType?: "HOME" | "BUREAU";

  @IsOptional()
  @IsString()
  bureauName?: string;

  @IsOptional()
  @IsString()
  occasion?: string;

  @IsOptional()
  @IsString()
  colors?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  budgetMin?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  budgetMax?: number;

  @IsOptional()
  @IsDateString()
  neededByDate?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  wilaya?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  honeypot?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  formStartedAt?: number;
}
