import { CustomRequestStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString } from "class-validator";

export class UpdateCustomRequestDto {
  @IsOptional()
  @IsEnum(CustomRequestStatus)
  status?: CustomRequestStatus;

  @IsOptional()
  @IsString()
  adminNotes?: string;
}