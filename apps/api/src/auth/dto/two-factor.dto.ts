import { IsString, Length } from "class-validator";

export class TwoFactorConfirmDto {
  @IsString()
  setupToken!: string;

  @IsString()
  @Length(6, 6)
  code!: string;
}
