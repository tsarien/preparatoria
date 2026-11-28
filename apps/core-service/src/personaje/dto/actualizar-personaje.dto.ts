import { Equals } from "class-validator";

export class ActualizarPersonajeDto {
  @Equals(true, { message: "Solo se puede marcar el aviso de práctica como visto." })
  avisoPracticaVisto!: true;
}
