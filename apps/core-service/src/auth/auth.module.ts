import { Module } from "@nestjs/common";
import { HasuraModule } from "../hasura/hasura.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";

@Module({
  imports: [HasuraModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
