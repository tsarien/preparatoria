import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module.js";
import { AutorizacionesModule } from "./autorizaciones/autorizaciones.module.js";
import { validarEntorno } from "./config/entorno.js";
import { SaludModule } from "./salud/salud.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: "../../.env",
      validate: validarEntorno,
    }),
    SaludModule,
    AuthModule,
    AutorizacionesModule,
  ],
})
export class AppModule {}
