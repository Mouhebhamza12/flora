import { IsBoolean, IsInt, IsObject, IsOptional, IsString, Min } from "class-validator";

export class UpdateSettingsDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  defaultShippingFee?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  defaultShippingFeeBureau?: number;

  @IsOptional()
  @IsObject()
  shippingFees?: Record<string, number>;

  @IsOptional()
  @IsObject()
  shippingFeesBureau?: Record<string, number>;

  @IsOptional()
  @IsString()
  contactEmail?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  whatsapp?: string;

  @IsOptional()
  @IsObject()
  socials?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  codEnabled?: boolean;
}
