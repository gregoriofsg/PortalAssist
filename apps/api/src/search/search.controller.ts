import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import {
  SearchResponse,
  SearchService,
} from './search.service';

interface ExpandedSearchResponse {
  originalQuery: string;
  intent: string;
  keywords: string[];
  expandedQuery: string;
  expansionDurationMs: number;
  search: SearchResponse;
}

@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly llmService: LlmService,
  ) {}

  @Get()
  async search(
    @Query('q') query?: string,
    @Query('size') requestedSize?: string,
  ): Promise<SearchResponse> {
    const normalizedQuery = this.validateQuery(query);
    const size = this.parseSize(requestedSize);

    return this.searchService.search(
      normalizedQuery,
      size,
    );
  }

  @Get('expanded')
  async expandedSearch(
    @Query('q') query?: string,
    @Query('size') requestedSize?: string,
  ): Promise<ExpandedSearchResponse> {
    const normalizedQuery = this.validateQuery(query);
    const size = this.parseSize(requestedSize);

    const startedAt = performance.now();

    const expansion =
      await this.llmService.expandQuery(normalizedQuery);

    const expansionDurationMs = Math.round(
      performance.now() - startedAt,
    );

    const expandedQuery = [
      expansion.intent,
      ...expansion.keywords,
    ].join(' | ');

    const search =
      await this.searchService.searchExpanded(
        {
          originalQuery: normalizedQuery,
          intent: expansion.intent,
          keywords: expansion.keywords,
        },
        size,
      );

    return {
      originalQuery: normalizedQuery,
      intent: expansion.intent,
      keywords: expansion.keywords,
      expandedQuery,
      expansionDurationMs,
      search,
    };
  }

  private validateQuery(query?: string): string {
    const normalizedQuery = query?.trim();

    if (!normalizedQuery) {
      throw new BadRequestException(
        'O parâmetro de consulta "q" é obrigatório.',
      );
    }

    return normalizedQuery;
  }

  private parseSize(requestedSize?: string): number {
    if (!requestedSize) {
      return 5;
    }

    const parsed = Number.parseInt(requestedSize, 10);

    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(
        'O parâmetro "size" deve ser um número inteiro positivo.',
      );
    }

    return Math.min(parsed, 20);
  }
}
