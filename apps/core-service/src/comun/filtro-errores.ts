import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from "@nestjs/common";

type RespuestaHttp = { status(codigo: number): { json(cuerpo: unknown): void } };

@Catch()
export class FiltroErrores implements ExceptionFilter {
  private readonly registro = new Logger("Errores");

  catch(error: unknown, host: ArgumentsHost) {
    const respuesta = host.switchToHttp().getResponse<RespuestaHttp>();

    if (error instanceof HttpException) {
      const cuerpo = error.getResponse();
      respuesta.status(error.getStatus()).json(typeof cuerpo === "string" ? { mensaje: cuerpo } : cuerpo);
      return;
    }

    this.registro.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
    respuesta.status(500).json({
      codigo: "ERROR_INESPERADO",
      mensaje: "No pudimos completar la acción. Intenta de nuevo.",
    });
  }
}
