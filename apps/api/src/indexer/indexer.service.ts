import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';
import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';
import {
  Dirent,
  promises as fs,
} from 'node:fs';
import * as path from 'node:path';

interface PortalDocument {
  id: string;
  title: string;
  headings: string[];
  content: string;
  url: string;
  sourceUrl: string;
  sourcePath: string;
  indexedAt: string;
}

export interface IndexingFailure {
  file: string;
  reason: string;
}

export interface IndexingResponse {
  portalDirectory: string;
  filesFound: number;
  documentsPrepared: number;
  documentsIndexed: number;
  documentsIgnored: number;
  ignoredFiles: string[];
  durationMs: number;
  failures: IndexingFailure[];
}

@Injectable()
export class IndexerService {
  private readonly logger = new Logger(IndexerService.name);

  private readonly elasticClient: Client;
  private readonly indexName: string;
  private readonly portalDirectory: string;
  private readonly portalPublicUrl: string;

  constructor(
    private readonly configService: ConfigService,
  ) {
    const elasticsearchNode =
      this.configService.get<string>(
        'ELASTICSEARCH_NODE',
        'http://localhost:9200',
      );

    this.indexName =
      this.configService.get<string>(
        'ELASTICSEARCH_INDEX',
        'portal-pages',
      );

    const configuredDirectory =
      this.configService.get<string>(
        'PORTAL_DIRECTORY',
        '../../portal',
      );

    this.portalDirectory = path.resolve(
      process.cwd(),
      configuredDirectory,
    );

    this.portalPublicUrl =
      this.configService
        .get<string>(
          'PORTAL_PUBLIC_URL',
          'http://localhost:8080',
        )
        .replace(/\/+$/, '');

    this.elasticClient = new Client({
      node: elasticsearchNode,
    });
  }

  async indexPortal(
    reset = false,
  ): Promise<IndexingResponse> {
    const startedAt = performance.now();

    try {
      await this.ensureIndexExists();

      const entries = await fs.readdir(
        this.portalDirectory,
        {
          withFileTypes: true,
        },
      );

      const htmlFiles = entries
        .filter(
          (entry: Dirent) =>
            entry.isFile() &&
            entry.name.toLowerCase().endsWith('.html'),
        )
        .map((entry: Dirent) => entry.name)
        .sort((a, b) =>
          a.localeCompare(b, 'pt-BR'),
        );

      if (reset) {
        await this.clearIndex();
      }

      const documents: PortalDocument[] = [];
      const failures: IndexingFailure[] = [];
      const ignoredFiles: string[] = [];

      for (const fileName of htmlFiles) {
        try {
          const document =
            await this.extractDocument(fileName);

          if (!document) {
            ignoredFiles.push(fileName);
            continue;
        }

          documents.push(document);
        } catch (error: unknown) {
          const reason =
            error instanceof Error
              ? error.message
              : 'Erro desconhecido';

          failures.push({
            file: fileName,
            reason,
          });

          this.logger.warn(
            `Falha ao processar "${fileName}": ${reason}`,
          );
        }
      }

      const documentsIndexed =
        await this.bulkIndex(documents);

        return {
        portalDirectory: this.portalDirectory,
        filesFound: htmlFiles.length,
        documentsPrepared: documents.length,
        documentsIndexed,
        documentsIgnored: ignoredFiles.length,
        ignoredFiles,
        durationMs: Math.round(performance.now() - startedAt),
        failures,
        };
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Erro desconhecido';

      this.logger.error(
        `Erro durante a indexação: ${message}`,
      );

      throw new InternalServerErrorException(
        `Não foi possível indexar o portal: ${message}`,
      );
    }
  }

  private async extractDocument(
    fileName: string,
  ): Promise<PortalDocument | null> {
    const sourcePath = path.join(
      this.portalDirectory,
      fileName,
    );

    const html = await fs.readFile(
      sourcePath,
      'utf8',
    );

    const $ = cheerio.load(html);

    this.removeIrrelevantElements($);

    const title = this.extractTitle($, fileName);
    const headings = this.extractHeadings($);

    const contentRoot =
      $('main').first().length > 0
        ? $('main').first()
        : $('article').first().length > 0
          ? $('article').first()
          : $('[role="main"]').first().length > 0
            ? $('[role="main"]').first()
            : $('body');

    const content = this.extractContent(
    $,
    contentRoot,
    );

    // Evita indexar arquivos vazios ou páginas salvas
    // que contenham somente scripts e marcação residual.
    if (content.length < 80) {
      this.logger.warn(
        `Página ignorada por possuir pouco conteúdo: ${fileName}`,
      );

      return null;
    }

    const canonicalUrl =
      $('link[rel="canonical"]')
        .first()
        .attr('href')
        ?.trim() ?? '';

    return {
      id: this.createDocumentId(fileName),
      title,
      headings,
      content,
      url: this.createLocalUrl(fileName),
      sourceUrl: canonicalUrl,
      sourcePath: fileName,
      indexedAt: new Date().toISOString(),
    };
  }

  private removeIrrelevantElements(
    $: cheerio.CheerioAPI,
  ): void {
    const selectors = [
      'script',
      'style',
      'noscript',
      'template',
      'svg',
      'canvas',
      'iframe',
      'form',
      'button',
      'input',
      'select',
      'textarea',

      // Estrutura repetitiva do portal.
      'header',
      'footer',
      'nav',
      '[role="navigation"]',
      '#menu-principal',
      '.menu',
      '.submenu',
      '.breadcrumb',

      // Recursos de consentimento, marketing e acessibilidade.
      '.cookie',
      '.cookies',
      '.modal',
      '.popup',
      '.survey',
      '.accessibility',
      '.social',
    ];

    $(selectors.join(',')).remove();
  }

  private extractTitle(
    $: cheerio.CheerioAPI,
    fileName: string,
  ): string {
    const heading = this.normalizeText(
      $('h1').first().text(),
    );

    if (heading) {
      return heading;
    }

    const documentTitle = this.normalizeText(
      $('title').first().text(),
    );

    if (documentTitle) {
      return documentTitle;
    }

    return path
      .basename(fileName, path.extname(fileName))
      .replace(/[_-]+/g, ' ')
      .trim();
  }

  private extractHeadings(
    $: cheerio.CheerioAPI,
  ): string[] {
    const headings = $('h1, h2, h3')
      .toArray()
      .map((element) =>
        this.normalizeText($(element).text()),
      )
      .filter(
        (heading): heading is string =>
          heading.length > 0,
      );

    return [...new Set(headings)];
  }

  private normalizeText(text: string): string {
    return text
      .replace(/\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private extractContent(
    $: cheerio.CheerioAPI,
    root: cheerio.Cheerio<AnyNode>,
    ): string {
    const relevantElements = root.find(
        'h1, h2, h3, h4, p, li, td, th, dt, dd',
    );

    const parts = relevantElements
        .toArray()
        .map((element) =>
        this.normalizeText($(element).text()),
        )
        .filter((text) => text.length > 0);

    const uniqueParts = [...new Set(parts)];

    if (uniqueParts.length > 0) {
        return uniqueParts.join(' ');
    }

    return this.normalizeText(root.text());
    }

  private createDocumentId(
    fileName: string,
  ): string {
    return path
      .basename(fileName, path.extname(fileName))
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private createLocalUrl(
    fileName: string,
  ): string {
    return `${this.portalPublicUrl}/${encodeURIComponent(
      fileName,
    )}`;
  }

  private async ensureIndexExists(): Promise<void> {
    const exists =
      await this.elasticClient.indices.exists({
        index: this.indexName,
      });

    if (!exists) {
      throw new Error(
        `O índice "${this.indexName}" não existe. Execute o script de criação do índice.`,
      );
    }
  }

  private async clearIndex(): Promise<void> {
    await this.elasticClient.deleteByQuery({
      index: this.indexName,
      refresh: true,
      conflicts: 'proceed',
      query: {
        match_all: {},
      },
    });

    this.logger.log(
      `Documentos anteriores removidos do índice "${this.indexName}".`,
    );
  }

  private async bulkIndex(
    documents: PortalDocument[],
  ): Promise<number> {
    if (documents.length === 0) {
      return 0;
    }

    const operations = documents.flatMap(
      (document) => [
        {
          index: {
            _index: this.indexName,
            _id: document.id,
          },
        },
        document,
      ],
    );

    const response =
      await this.elasticClient.bulk({
        refresh: true,
        operations,
      });

    if (response.errors) {
      const errorItems = response.items.filter(
        (item) => item.index?.error,
      );

      for (const item of errorItems) {
        this.logger.error(
          JSON.stringify(item.index?.error),
        );
      }

      throw new Error(
        `${errorItems.length} documento(s) falharam durante a indexação em lote.`,
      );
    }

    return response.items.length;
  }
}
