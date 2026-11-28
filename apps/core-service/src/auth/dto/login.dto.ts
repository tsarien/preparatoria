import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

const MENSAJE = "Escribe tu correo y tu contraseña.";

export class LoginDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value))
  @IsString({ message: MENSAJE })
  @IsNotEmpty({ message: MENSAJE })
  @MaxLength(120, { message: MENSAJE })
  correo!: string;

  @IsString({ message: MENSAJE })
  @IsNotEmpty({ message: MENSAJE })
  @MaxLength(128, { message: MENSAJE })
  contrasena!: string;
}
