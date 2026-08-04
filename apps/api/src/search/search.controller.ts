import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import {
  SearchResponse,
  SearchService,
} from './search.service';

@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
  ) {}

  @Get()
  async search(
    @Query('q') query?: string,
    @Query('size') requestedSize?: string,
  ): Promise<SearchResponse> {
    const normalizedQuery = query?.trim();

    if (!normalizedQuery) {
      throw new BadRequestException(
        'O parâmetro de consulta "q" é obrigatório.',
      );
    }

    const size = this.parseSize(requestedSize);

    return this.searchService.search(
      normalizedQuery,
      size,
    );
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
