import { IsOptional, IsString } from "class-validator";

export class LocalizedStringDto {
  @IsOptional()
  @IsString()
  en?: string;

  @IsOptional()
  @IsString()
  fr?: string;

  @IsOptional()
  @IsString()
  ar?: string;
}
