import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import type { Entorno } from "./config/entorno.js";

const app = await NestFactory.create(AppModule);
app.setGlobalPrefix("api");

const config = app.get<ConfigService<Entorno, true>>(ConfigService);
const origenes = config.get("CORS_ORIGENES", { infer: true });
app.enableCors({ origin: origenes });

const puerto = config.get("PORT", { infer: true });
await app.listen(puerto);

const registro = new Logger("Arranque");
registro.log(`Core escuchando en http://localhost:${puerto}/api`);
registro.log(`CORS permitido para ${origenes.join(", ")}`);
registro.log(`Hasura configurado en ${config.get("HASURA_GRAPHQL_URL", { infer: true })}`);
