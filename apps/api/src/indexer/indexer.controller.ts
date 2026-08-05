import {
  Controller,
  Post,
  Query,
} from '@nestjs/common';
import {
  IndexerService,
  IndexingResponse,
} from './indexer.service';

@Controller('index')
export class IndexerController {
  constructor(
    private readonly indexerService: IndexerService,
  ) {}

  @Post()
  async indexPortal(
    @Query('reset') reset?: string,
  ): Promise<IndexingResponse> {
    const shouldReset =
      reset === 'true' || reset === '1';

    return this.indexerService.indexPortal(
      shouldReset,
    );
  }
}
