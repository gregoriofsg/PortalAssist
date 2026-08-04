import { SearchResponse, SearchService } from './search.service';
export declare class SearchController {
    private readonly searchService;
    constructor(searchService: SearchService);
    search(query?: string, requestedSize?: string): Promise<SearchResponse>;
    private parseSize;
}
