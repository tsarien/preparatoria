import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { HasuraModule } from "../hasura/hasura.module.js";
import { RetosController } from "./retos.controller.js";
import { RetosService } from "./retos.service.js";

@Module({
  imports: [HasuraModule, AuthModule],
  controllers: [RetosController],
  providers: [RetosService],
})
export class RetosModule {}
