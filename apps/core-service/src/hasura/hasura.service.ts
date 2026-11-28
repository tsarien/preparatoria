import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Entorno } from "../config/entorno.js";
import { ErrorHasura } from "./errores.js";

const TIEMPO_LIMITE_MS = 8000;

type RespuestaGraphQL<T> = {
  data?: T;
  errors?: { message: string; extensions?: { code?: string } }[];
};

@Injectable()
export class HasuraService {
  private readonly url: string;
  private readonly secreto: string;
  private readonly registro = new Logger(HasuraService.name);

  constructor(config: ConfigService<Entorno, true>) {
    this.url = config.get("HASURA_GRAPHQL_URL", { infer: true });
    this.secreto = config.get("HASURA_GRAPHQL_ADMIN_SECRET", { infer: true });
  }

  async consultar<T>(consulta: string, variables: Record<string, unknown> = {}): Promise<T> {
    let respuesta: Response;
    try {
      respuesta = await fetch(this.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-hasura-admin-secret": this.secreto,
        },
        body: JSON.stringify({ query: consulta, variables }),
        signal: AbortSignal.timeout(TIEMPO_LIMITE_MS),
      });
    } catch (e) {
      if (e instanceof Error && e.name === "TimeoutError") {
        this.registro.error(`Hasura no respondió en ${TIEMPO_LIMITE_MS} ms`);
        throw new ErrorHasura("tiempo", "Hasura no respondió a tiempo");
      }
      this.registro.error(`No se pudo conectar con Hasura: ${e instanceof Error ? e.message : e}`);
      throw new ErrorHasura("conexion", "No se pudo conectar con Hasura");
    }

    if (!respuesta.ok) {
      this.registro.error(`Hasura respondió HTTP ${respuesta.status}`);
      throw new ErrorHasura("http", `Hasura respondió HTTP ${respuesta.status}`);
    }

    const cuerpo = (await respuesta.json()) as RespuestaGraphQL<T>;
    if (cuerpo.errors?.length) {
      const detalle = cuerpo.errors.map((e) => `${e.extensions?.code ?? "error"}: ${e.message}`).join("; ");
      this.registro.error(`Error GraphQL: ${detalle}`);
      throw new ErrorHasura("graphql", "La consulta a Hasura falló");
    }
    if (cuerpo.data === undefined) {
      throw new ErrorHasura("graphql", "Hasura respondió sin datos");
    }
    return cuerpo.data;
  }
}
