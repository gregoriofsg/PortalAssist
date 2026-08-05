import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IndexerModule } from './indexer/indexer.module';
import { SearchModule } from './search/search.module';
import { LlmModule } from './llm/llm.module';
import { AskModule } from './ask/ask.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    SearchModule,
    IndexerModule,
    LlmModule,
    AskModule,
  ],
})
export class AppModule {}
