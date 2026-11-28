import { Transform } from "class-transformer";
import { Equals, IsEmail, IsISO8601, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

const recortar = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value);
const correoNormalizado = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().toLowerCase() || undefined : value;

export class RegistroDto {
  @Transform(recortar)
  @IsString({ message: "Escribe tu nombre." })
  @IsNotEmpty({ message: "Escribe tu nombre." })
  @MaxLength(80, { message: "El nombre puede tener hasta 80 caracteres." })
  nombre!: string;

  @Transform(correoNormalizado)
  @IsEmail({}, { message: "Escribe un correo válido, por ejemplo nombre@correo.com." })
  @MaxLength(120, { message: "El correo puede tener hasta 120 caracteres." })
  correo!: string;

  @IsString({ message: "La contraseña debe tener al menos 8 caracteres." })
  @MinLength(8, { message: "La contraseña debe tener al menos 8 caracteres." })
  @MaxLength(128, { message: "La contraseña puede tener hasta 128 caracteres." })
  contrasena!: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "Escribe tu fecha de nacimiento." })
  @IsISO8601({ strict: true }, { message: "Escribe tu fecha de nacimiento." })
  fechaNacimiento!: string;

  @Transform(correoNormalizado)
  @IsOptional()
  @IsEmail({}, { message: "Escribe un correo válido para tu acudiente." })
  @MaxLength(120, { message: "El correo puede tener hasta 120 caracteres." })
  correoAcudiente?: string;

  @Equals(true, { message: "Debes aceptar el tratamiento de tus datos personales para crear la cuenta." })
  aceptaTratamientoDatos!: boolean;
}
