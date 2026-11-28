import { Module } from "@nestjs/common";
import { HasuraService } from "./hasura.service.js";

@Module({
  providers: [HasuraService],
  exports: [HasuraService],
})
export class HasuraModule {}
