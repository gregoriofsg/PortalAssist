"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const elasticsearch_1 = require("@elastic/elasticsearch");
let SearchService = class SearchService {
    configService;
    client;
    indexName;
    constructor(configService) {
        this.configService = configService;
        const node = this.configService.get('ELASTICSEARCH_NODE', 'http://localhost:9200');
        this.indexName = this.configService.get('ELASTICSEARCH_INDEX', 'portal-pages');
        this.client = new elasticsearch_1.Client({ node });
    }
    async search(query, size = 5) {
        const startedAt = performance.now();
        try {
            const response = await this.client.search({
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
            const total = typeof response.hits.total === 'number'
                ? response.hits.total
                : (response.hits.total?.value ?? 0);
            const results = response.hits.hits.map((hit, index) => {
                const source = hit._source;
                if (!source) {
                    throw new Error(`Documento ${hit._id} retornado sem campo _source.`);
                }
                const highlightedContent = hit.highlight?.content?.[0];
                return {
                    rank: index + 1,
                    id: source.id,
                    title: source.title,
                    url: source.url,
                    sourceUrl: source.sourceUrl,
                    sourcePath: source.sourcePath,
                    score: hit._score ?? 0,
                    excerpt: highlightedContent ??
                        this.createExcerpt(source.content),
                };
            });
            return {
                query,
                total,
                durationMs: Math.round(performance.now() - startedAt),
                results,
            };
        }
        catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Erro desconhecido';
            console.error(`Erro ao pesquisar no Elasticsearch: ${message}`);
            throw new common_1.ServiceUnavailableException('Não foi possível consultar o mecanismo de busca.');
        }
    }
    createExcerpt(content) {
        const normalized = content
            .replace(/\s+/g, ' ')
            .trim();
        if (normalized.length <= 220) {
            return normalized;
        }
        return `${normalized.slice(0, 220)}...`;
    }
};
exports.SearchService = SearchService;
exports.SearchService = SearchService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SearchService);
//# sourceMappingURL=search.service.js.map