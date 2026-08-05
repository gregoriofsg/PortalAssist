import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  GroundingDocument,
  LlmService,
} from '../llm/llm.service';
import {
  SearchResult,
  SearchService,
} from '../search/search.service';

export interface AnswerSource {
  rank: number;
  title: string;
  url: string;
  sourceUrl: string;
  score: number;
  excerpt: string;
}

export interface AskMetrics {
  expansionMs: number;
  searchMs: number;
  generationMs: number;
  totalMs: number;
}

export interface AskResponse {
  question: string;
  intent: string;
  keywords: string[];
  answer: string;
  sufficientContext: boolean;
  sources: AnswerSource[];
  metrics: AskMetrics;
}

@Injectable()
export class AskService {
  constructor(
    private readonly llmService: LlmService,
    private readonly searchService: SearchService,
  ) {}

  async ask(
    question: string,
    topK = 3,
  ): Promise<AskResponse> {
    const totalStartedAt = performance.now();

    const expansionStartedAt = performance.now();

    const expansion =
      await this.llmService.expandQuery(question);

    const expansionMs = Math.round(
      performance.now() - expansionStartedAt,
    );

    const searchStartedAt = performance.now();

    const search =
      await this.searchService.searchExpanded(
        {
          originalQuery: question,
          intent: expansion.intent,
          keywords: expansion.keywords,
        },
        topK,
        true,
      );

    const searchMs = Math.round(
      performance.now() - searchStartedAt,
    );

    const groundingDocuments =
      this.toGroundingDocuments(search.results);

    const generationStartedAt =
      performance.now();

    const generated =
      await this.llmService.generateGroundedAnswer(
        question,
        groundingDocuments,
      );

    const generationMs = Math.round(
      performance.now() -
        generationStartedAt,
    );

    const sources = this.selectCitedSources(
      search.results,
      generated.citedSourceRanks,
    );

    return {
      question,
      intent: expansion.intent,
      keywords: expansion.keywords,
      answer: generated.answer,
      sufficientContext:
        generated.sufficientContext,
      sources,
      metrics: {
        expansionMs,
        searchMs,
        generationMs,
        totalMs: Math.round(
          performance.now() - totalStartedAt,
        ),
      },
    };
  }

  private toGroundingDocuments(
    results: SearchResult[],
  ): GroundingDocument[] {
    return results
      .filter(
        (
          result,
        ): result is SearchResult & {
          content: string;
        } =>
          typeof result.content === 'string' &&
          result.content.trim().length > 0,
      )
      .map((result) => ({
        rank: result.rank,
        title: result.title,
        content: result.content,
        sourceUrl: result.sourceUrl,
        localUrl: result.url,
      }));
  }

  private selectCitedSources(
    results: SearchResult[],
    citedRanks: number[],
  ): AnswerSource[] {
    const requestedRanks =
      citedRanks.length > 0
        ? new Set(citedRanks)
        : new Set(
            results
              .slice(0, 1)
              .map((result) => result.rank),
          );

    return results
      .filter((result) =>
        requestedRanks.has(result.rank),
      )
      .map((result) => ({
        rank: result.rank,
        title: result.title,
        url: result.url,
        sourceUrl: result.sourceUrl,
        score: result.score,
        excerpt: result.excerpt,
      }));
  }
}
