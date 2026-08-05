import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

@Module({
  imports: [LlmModule],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
