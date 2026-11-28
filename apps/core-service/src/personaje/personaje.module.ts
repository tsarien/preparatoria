import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { HasuraModule } from "../hasura/hasura.module.js";
import { PersonajeController } from "./personaje.controller.js";
import { PersonajeService } from "./personaje.service.js";

@Module({
  imports: [HasuraModule, AuthModule],
  controllers: [PersonajeController],
  providers: [PersonajeService],
})
export class PersonajeModule {}
