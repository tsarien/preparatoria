import { Module } from "@nestjs/common";
import { HasuraModule } from "../hasura/hasura.module.js";
import { AutorizacionesController } from "./autorizaciones.controller.js";
import { AutorizacionesService } from "./autorizaciones.service.js";

@Module({
  imports: [HasuraModule],
  controllers: [AutorizacionesController],
  providers: [AutorizacionesService],
})
export class AutorizacionesModule {}
