import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module';
import { SearchModule } from '../search/search.module';
import { AskController } from './ask.controller';
import { AskService } from './ask.service';

@Module({
  imports: [
    LlmModule,
    SearchModule,
  ],
  controllers: [AskController],
  providers: [AskService],
})
export class AskModule {}
