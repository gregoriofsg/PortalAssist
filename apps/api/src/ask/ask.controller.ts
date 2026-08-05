import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import {
  AskResponse,
  AskService,
} from './ask.service';

@Controller('ask')
export class AskController {
  constructor(
    private readonly askService: AskService,
  ) {}

  @Get()
  async ask(
    @Query('q') query?: string,
    @Query('topK') requestedTopK?: string,
  ): Promise<AskResponse> {
    const normalizedQuestion = query?.trim();

    if (!normalizedQuestion) {
      throw new BadRequestException(
        'O parâmetro de consulta "q" é obrigatório.',
      );
    }

    const topK = this.parseTopK(requestedTopK);

    return this.askService.ask(
      normalizedQuestion,
      topK,
    );
  }

  private parseTopK(
    requestedTopK?: string,
  ): number {
    if (!requestedTopK) {
      return 3;
    }

    const parsed = Number.parseInt(
      requestedTopK,
      10,
    );

    if (
      !Number.isInteger(parsed) ||
      parsed < 1
    ) {
      throw new BadRequestException(
        'O parâmetro "topK" deve ser um número inteiro positivo.',
      );
    }

    return Math.min(parsed, 5);
  }
}
