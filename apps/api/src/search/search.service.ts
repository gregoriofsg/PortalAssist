import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Client,
  estypes,
} from '@elastic/elasticsearch';

interface PortalPage {
  id: string;
  title: string;
  headings: string[];
  content: string;
  url: string;
  sourceUrl: string;
  sourcePath: string;
  indexedAt: string;
}

export interface ExpandedSearchInput {
  originalQuery: string;
  intent: string;
  keywords: string[];
}

export interface SearchResult {
  rank: number;
  id: string;
  title: string;
  url: string;
  sourceUrl: string;
  sourcePath: string;
  score: number;
  excerpt: string;
  content?: string;
}

export interface SearchResponse {
  query: string;
  total: number;
  durationMs: number;
  results: SearchResult[];
}

@Injectable()
export class SearchService {
  private readonly client: Client;
  private readonly indexName: string;

  constructor(
    private readonly configService: ConfigService,
  ) {
    const node = this.configService.get<string>(
      'ELASTICSEARCH_NODE',
      'http://localhost:9200',
    );

    this.indexName = this.configService.get<string>(
      'ELASTICSEARCH_INDEX',
      'portal-pages',
    );

    this.client = new Client({ node });
  }

  async search(
    query: string,
    size = 5,
  ): Promise<SearchResponse> {
    const startedAt = performance.now();

    try {
      const response =
        await this.client.search<PortalPage>({
          index: this.indexName,
          size,
          track_total_hits: true,

          _source: [
            'id',
            'title',
            'content',
            'url',
            'sourceUrl',
            'sourcePath',
          ],

          query: {
            bool: {
              should: [
                {
                  multi_match: {
                    query,
                    fields: [
                      'title^6',
                      'headings^4',
                      'content',
                    ],
                    type: 'phrase',
                    boost: 4,
                  },
                },
                {
                  multi_match: {
                    query,
                    fields: [
                      'title^4',
                      'headings^3',
                      'content',
                    ],
                    type: 'best_fields',
                    operator: 'or',
                    minimum_should_match: '60%',
                  },
                },
              ],
              minimum_should_match: 1,
            },
          },

          highlight: this.createHighlight(),
        });

      return this.mapSearchResponse(
        query,
        response,
        startedAt,
      );
    } catch (error: unknown) {
      this.handleSearchError(
        error,
        'Erro ao pesquisar no Elasticsearch',
        'Não foi possível consultar o mecanismo de busca.',
      );
    }
  }

  async searchExpanded(
    input: ExpandedSearchInput,
    size = 5,
    includeContent = false,
  ): Promise<SearchResponse> {
    const startedAt = performance.now();

    try {
      const significantKeywords =
        this.filterKeywords(input.keywords);

      const response =
        await this.client.search<PortalPage>({
          index: this.indexName,
          size,
          track_total_hits: true,

          _source: [
            'id',
            'title',
            'content',
            'url',
            'sourceUrl',
            'sourcePath',
          ],

          query: {
            bool: {
              should: [
                {
                  multi_match: {
                    query: input.originalQuery,
                    fields: [
                      'title^5',
                      'headings^4',
                      'content',
                    ],
                    type: 'best_fields',
                    minimum_should_match: '50%',
                    boost: 2,
                  },
                },
                {
                  multi_match: {
                    query: input.intent,
                    fields: [
                      'title^7',
                      'headings^5',
                      'content^2',
                    ],
                    type: 'phrase',
                    boost: 5,
                  },
                },
                ...significantKeywords.map(
                  (keyword) => ({
                    multi_match: {
                      query: keyword,
                      fields: [
                        'title^6',
                        'headings^4',
                        'content',
                      ],
                      type: keyword.includes(' ')
                        ? ('phrase' as const)
                        : ('best_fields' as const),
                      boost: this.getKeywordBoost(
                        keyword,
                      ),
                    },
                  }),
                ),
              ],

              minimum_should_match: 1,
            },
          },

          highlight: this.createHighlight(),
        });

      return this.mapSearchResponse(
        input.originalQuery,
        response,
        startedAt,
        includeContent
      );
    } catch (error: unknown) {
      this.handleSearchError(
        error,
        'Erro na busca expandida',
        'Não foi possível realizar a busca expandida.',
      );
    }
  }

  private filterKeywords(
    keywords: string[],
  ): string[] {
    const ignoredTerms = new Set([
      'pucrs',
      'faculdade',
      'curso',
      'entrar',
      'informação',
      'informações',
      'serviço',
      'serviços',
    ]);

    return [...new Set(
      keywords
        .map((keyword) => keyword.trim())
        .filter((keyword) => keyword.length >= 4)
        .filter(
          (keyword) =>
            !ignoredTerms.has(
              keyword.toLowerCase(),
            ),
        ),
    )];
  }

  private getKeywordBoost(
    keyword: string,
  ): number {
    const normalized = keyword
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    if (
      normalized.includes('transferencia') ||
      normalized.includes('vestibular') ||
      normalized.includes('mestrado') ||
      normalized.includes('doutorado')
    ) {
      return 6;
    }

    return keyword.includes(' ') ? 3 : 2;
  }

  private createHighlight():
    estypes.SearchHighlight {
    return {
      pre_tags: ['<mark>'],
      post_tags: ['</mark>'],
      fields: {
        content: {
          fragment_size: 220,
          number_of_fragments: 1,
        },
      },
    };
  }

  private mapSearchResponse(
    query: string,
    response: estypes.SearchResponse<PortalPage>,
    startedAt: number,
    includeContent=false,
  ): SearchResponse {
    const total =
      typeof response.hits.total === 'number'
        ? response.hits.total
        : (response.hits.total?.value ?? 0);

    const results = response.hits.hits.map(
      (hit, index) => {
        const source = hit._source;

        if (!source) {
          throw new Error(
            `Documento ${hit._id} retornado sem _source.`,
          );
        }

        const highlightedContent =
          hit.highlight?.content?.[0];

        return {
          rank: index + 1,
          id: source.id,
          title: source.title,
          url: source.url,
          sourceUrl: source.sourceUrl,
          sourcePath: source.sourcePath,
          score: hit._score ?? 0,
          excerpt:
            highlightedContent ??
            this.createExcerpt(source.content),

        ...(includeContent ? { content: source.content }: {}),
        };
      },
    );

    return {
      query,
      total,
      durationMs: Math.round(
        performance.now() - startedAt,
      ),
      results,
    };
  }

  private createExcerpt(
    content: string,
  ): string {
    const normalized = content
      .replace(/\s+/g, ' ')
      .trim();

    if (normalized.length <= 220) {
      return normalized;
    }

    return `${normalized.slice(0, 220)}...`;
  }

  private handleSearchError(
    error: unknown,
    logPrefix: string,
    publicMessage: string,
  ): never {
    const message =
      error instanceof Error
        ? error.message
        : 'Erro desconhecido';

    console.error(`${logPrefix}: ${message}`);

    throw new ServiceUnavailableException(
      publicMessage,
    );
  }
}
