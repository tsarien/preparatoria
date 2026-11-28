import { Module } from "@nestjs/common";
import { HasuraModule } from "../hasura/hasura.module.js";
import { SaludController } from "./salud.controller.js";
import { SaludService } from "./salud.service.js";

@Module({
  imports: [HasuraModule],
  controllers: [SaludController],
  providers: [SaludService],
})
export class SaludModule {}
