import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import type { Entorno } from "../config/entorno.js";
import { HasuraModule } from "../hasura/hasura.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { SesionGuard } from "./sesion.guard.js";
import { DURACION_SESION_SEGUNDOS } from "./sesion.js";

@Module({
  imports: [
    HasuraModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Entorno, true>) => ({
        secret: config.get("JWT_SECRETO", { infer: true }),
        signOptions: { expiresIn: DURACION_SESION_SEGUNDOS },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, SesionGuard],
  exports: [JwtModule, SesionGuard],
})
export class AuthModule {}
