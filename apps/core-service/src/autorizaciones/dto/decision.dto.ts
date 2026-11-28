import { IsIn } from "class-validator";

export const DECISIONES = ["APROBAR", "RECHAZAR"] as const;
export type Decision = (typeof DECISIONES)[number];

export class DecisionDto {
  @IsIn(DECISIONES, { message: "Elige APROBAR o RECHAZAR." })
  decision!: Decision;
}
