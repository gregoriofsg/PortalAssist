import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface QueryExpansion {
  intent: string;
  keywords: string[];
}

export interface GroundingDocument {
  rank: number;
  title: string;
  content: string;
  sourceUrl: string;
  localUrl: string;
}

export interface GroundedAnswer {
  answer: string;
  citedSourceRanks: number[];
  sufficientContext: boolean;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);

  private readonly baseUrl: string;
  private readonly model: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService
      .get<string>('LLM_BASE_URL', 'http://localhost:11434/v1')
      .replace(/\/+$/, '');

    this.model = this.configService.get<string>(
      'LLM_MODEL',
      'qwen3:4b-instruct',
    );

    this.apiKey = this.configService.get<string>(
      'LLM_API_KEY',
      'local',
    );

    this.timeoutMs = Number(
      this.configService.get<string>(
        'LLM_TIMEOUT_MS',
        '120000',
      ),
    );
  }

  async expandQuery(question: string): Promise<QueryExpansion> {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      this.timeoutMs,
    );

    try {
      const response = await fetch(
        `${this.baseUrl}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: this.model,
            temperature: 0,
            max_tokens: 220,
            messages: [
              {
                role: 'system',
                content:
                  'Você expande consultas para uma busca lexical em um portal universitário.',
              },
              {
                role: 'user',
                content: this.buildExpansionPrompt(question),
              },
            ],
          }),
        },
      );

      if (!response.ok) {
        const body = await response.text();

        throw new Error(
          `Ollama retornou HTTP ${response.status}: ${body}`,
        );
      }

      const data =
        (await response.json()) as ChatCompletionResponse;

      const content =
        data.choices?.[0]?.message?.content?.trim();

      if (!content) {
        throw new Error('O modelo retornou conteúdo vazio.');
      }

      return this.parseExpansion(content);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Erro desconhecido';

      this.logger.error(
        `Falha na expansão da consulta: ${message}`,
      );

      throw new ServiceUnavailableException(
        'Não foi possível expandir a consulta.',
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  async generateGroundedAnswer(
      question: string,
      documents: GroundingDocument[],
  ): Promise<GroundedAnswer> {
    if (documents.length === 0) {
      return {
        answer:
          'Não foram encontradas informações suficientes no portal para responder à pergunta.',
        citedSourceRanks: [],
        sufficientContext: false,
      };
    }

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      this.timeoutMs,
    );

    try {
      const response = await fetch(
        `${this.baseUrl}/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: this.model,
            temperature: 0,
            max_tokens: 500,
            messages: [
              {
                role: 'system',
                content: [
                  'Você é um assistente do portal da PUCRS.',
                  'Responda exclusivamente com base nas fontes fornecidas.',
                  'Não utilize conhecimento externo.',
                  'Não invente prazos, documentos, valores, procedimentos ou contatos.',
                  'Quando as fontes forem insuficientes, informe isso claramente.',
                  'Responda de forma objetiva e acolhedora.',
                ].join(' '),
              },
              {
                role: 'user',
                content: this.buildGroundedAnswerPrompt(
                  question,
                  documents,
                ),
              },
            ],
          }),
        },
      );

      if (!response.ok) {
        const body = await response.text();

        throw new Error(
          `Ollama retornou HTTP ${response.status}: ${body}`,
        );
      }

      const data =
        (await response.json()) as ChatCompletionResponse;

      const content =
        data.choices?.[0]?.message?.content?.trim();

      if (!content) {
        throw new Error(
          'O modelo retornou uma resposta vazia.',
        );
      }

      return this.parseGroundedAnswer(
        content,
        documents.length,
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Erro desconhecido';

      this.logger.error(
        `Falha na geração da resposta: ${message}`,
      );

      throw new ServiceUnavailableException(
        'Não foi possível gerar a resposta fundamentada.',
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  private parseGroundedAnswer(
      rawContent: string,
      sourceCount: number,
    ): GroundedAnswer {
      const cleaned = rawContent
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const match = cleaned.match(/\{[\s\S]*\}/);

      if (!match) {
        throw new Error(
          `Resposta sem JSON reconhecível: ${cleaned}`,
        );
      }

      const parsed = JSON.parse(match[0]) as {
        answer?: unknown;
        citedSourceRanks?: unknown;
        sufficientContext?: unknown;
      };

      const answer =
        typeof parsed.answer === 'string'
          ? parsed.answer.trim()
          : '';

      const citedSourceRanks =
        Array.isArray(parsed.citedSourceRanks)
          ? parsed.citedSourceRanks
              .filter(
                (rank): rank is number =>
                  typeof rank === 'number' &&
                  Number.isInteger(rank) &&
                  rank >= 1 &&
                  rank <= sourceCount,
              )
          : [];

      const sufficientContext =
        typeof parsed.sufficientContext === 'boolean'
          ? parsed.sufficientContext
          : citedSourceRanks.length > 0;

      if (!answer) {
        throw new Error(
          'O modelo não retornou uma resposta válida.',
        );
      }

      return {
        answer,
        citedSourceRanks: [
          ...new Set(citedSourceRanks),
        ],
        sufficientContext,
      };
    }





private buildGroundedAnswerPrompt(
  question: string,
  documents: GroundingDocument[],
): string {
  const sources = documents
    .map((document) => {
      const limitedContent =
        this.limitDocumentContent(
          document.content,
          5000,
        );

      return [
        `FONTE ${document.rank}`,
        `Título: ${document.title}`,
        `Conteúdo: ${limitedContent}`,
      ].join('\n');
    })
    .join('\n\n---\n\n');

  return `
Responda à pergunta utilizando somente as fontes abaixo.

Regras obrigatórias:
- não use conhecimento externo;
- não invente informações;
- não mencione informações que não estejam nas fontes;
- produza uma resposta curta, com no máximo três parágrafos;
- indique no texto as fontes no formato [Fonte 1], [Fonte 2];
- utilize somente números de fontes realmente fornecidas;
- caso as fontes não permitam responder, marque sufficientContext como false;
- devolva exclusivamente JSON válido;
- não use bloco Markdown.

Formato:
{
  "answer": "resposta com referências como [Fonte 1]",
  "citedSourceRanks": [1],
  "sufficientContext": true
}

Pergunta:
${question}

Fontes:
${sources}
`.trim();
}

private limitDocumentContent(
  content: string,
  maximumLength: number,
): string {
  const normalized = content
    .replace(/\s+/g, ' ')
    .trim();

  if (normalized.length <= maximumLength) {
    return normalized;
  }

  return `${normalized.slice(0, maximumLength)}...`;
}

  private buildExpansionPrompt(question: string): string {
    return `
Retorne exclusivamente JSON válido.

Analise a pergunta e produza:
- uma intenção curta;
- entre 3 e 8 termos ou expressões úteis para busca lexical;
- possíveis termos institucionais utilizados pela universidade.

Não responda à pergunta.
Não use Markdown.
Não escreva explicações.

Formato:
{
  "intent": "string",
  "keywords": ["string"]
}

Pergunta:
${question}
`.trim();
  }

  private parseExpansion(rawContent: string): QueryExpansion {
    const cleaned = rawContent
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const match = cleaned.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error(
        `Resposta sem JSON reconhecível: ${cleaned}`,
      );
    }

    const parsed = JSON.parse(match[0]) as {
      intent?: unknown;
      keywords?: unknown;
    };

    const intent =
      typeof parsed.intent === 'string'
        ? parsed.intent.trim()
        : '';

    const keywords = Array.isArray(parsed.keywords)
      ? parsed.keywords
          .filter(
            (item): item is string =>
              typeof item === 'string',
          )
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 8)
      : [];

    if (!intent || keywords.length === 0) {
      throw new Error(
        'O modelo não retornou intent e keywords válidos.',
      );
    }

    return {
      intent,
      keywords: [...new Set(keywords)],
    };
  }
}
