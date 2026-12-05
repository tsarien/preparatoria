import { Type } from "class-transformer";
import { IsDefined, IsInt, Max, Min, ValidateNested } from "class-validator";

const MENSAJE = "Escribe un número entero de $0 o más.";
const MONTO_MAXIMO = 1_000_000_000;

class MontosDto {
  @IsInt({ message: MENSAJE }) @Min(0, { message: MENSAJE }) @Max(MONTO_MAXIMO, { message: MENSAJE })
  vivienda!: number;

  @IsInt({ message: MENSAJE }) @Min(0, { message: MENSAJE }) @Max(MONTO_MAXIMO, { message: MENSAJE })
  comida!: number;

  @IsInt({ message: MENSAJE }) @Min(0, { message: MENSAJE }) @Max(MONTO_MAXIMO, { message: MENSAJE })
  transporte!: number;

  @IsInt({ message: MENSAJE }) @Min(0, { message: MENSAJE }) @Max(MONTO_MAXIMO, { message: MENSAJE })
  ahorro!: number;

  @IsInt({ message: MENSAJE }) @Min(0, { message: MENSAJE }) @Max(MONTO_MAXIMO, { message: MENSAJE })
  ocio!: number;
}

export class RepartoDto {
  @IsDefined({ message: "Envía los cinco montos." })
  @ValidateNested()
  @Type(() => MontosDto)
  montos!: MontosDto;
}
