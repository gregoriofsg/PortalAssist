import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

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

export interface SearchResult {
  rank: number;
  id: string;
  title: string;
  url: string;
  sourceUrl: string;
  sourcePath: string;
  score: number;
  excerpt: string;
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

  constructor(private readonly configService: ConfigService) {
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

  async search(query: string, size = 5): Promise<SearchResponse> {
    const startedAt = performance.now();

    try {
      const response = await this.client.search<PortalPage>({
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
          multi_match: {
            query,
            fields: [
              'title^4',
              'headings^3',
              'content',
            ],
            type: 'best_fields',
          },
        },

        highlight: {
          pre_tags: ['<mark>'],
          post_tags: ['</mark>'],
          fields: {
            content: {
              fragment_size: 220,
              number_of_fragments: 1,
            },
          },
        },
      });

      const total =
        typeof response.hits.total === 'number'
          ? response.hits.total
          : (response.hits.total?.value ?? 0);

      const results = response.hits.hits.map((hit, index) => {
        const source = hit._source;

        if (!source) {
          throw new Error(
            `Documento ${hit._id} retornado sem campo _source.`,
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
        };
      });

      return {
        query,
        total,
        durationMs: Math.round(performance.now() - startedAt),
        results,
      };
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Erro desconhecido';

      console.error(
        `Erro ao pesquisar no Elasticsearch: ${message}`,
      );

      throw new ServiceUnavailableException(
        'Não foi possível consultar o mecanismo de busca.',
      );
    }
  }

  private createExcerpt(content: string): string {
    const normalized = content
      .replace(/\s+/g, ' ')
      .trim();

    if (normalized.length <= 220) {
      return normalized;
    }

    return `${normalized.slice(0, 220)}...`;
  }
}
