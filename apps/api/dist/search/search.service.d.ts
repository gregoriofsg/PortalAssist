import { ConfigService } from '@nestjs/config';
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
export declare class SearchService {
    private readonly configService;
    private readonly client;
    private readonly indexName;
    constructor(configService: ConfigService);
    search(query: string, size?: number): Promise<SearchResponse>;
    private createExcerpt;
}
