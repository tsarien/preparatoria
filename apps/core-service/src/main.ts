import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { FiltroErrores } from "./comun/filtro-errores.js";
import { validacionGlobal } from "./comun/validacion.js";
import type { Entorno } from "./config/entorno.js";

const app = await NestFactory.create(AppModule);
app.setGlobalPrefix("api");
app.useGlobalPipes(validacionGlobal);
app.useGlobalFilters(new FiltroErrores());

const config = app.get<ConfigService<Entorno, true>>(ConfigService);
const origenes = config.get("CORS_ORIGEN", { infer: true });
app.enableCors({ origin: origenes });

const puerto = config.get("PORT", { infer: true });
await app.listen(puerto);

const registro = new Logger("Arranque");
registro.log(`Core escuchando en http://localhost:${puerto}/api`);
registro.log(`CORS permitido para ${origenes.join(", ")}`);
registro.log(
  `Hasura configurado en ${config.get("HASURA_GRAPHQL_URL", { infer: true })}`,
);
