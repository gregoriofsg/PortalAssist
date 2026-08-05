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

interface ApiError {
  message?: string | string[];
}

const DEFAULT_API_URL = 'http://localhost:3000/api';

export async function askPortal(
  question: string,
  signal?: AbortSignal,
): Promise<AskResponse> {
  const apiUrl =
    document
      .querySelector<HTMLScriptElement>(
        'script[data-portal-assist]',
      )
      ?.dataset.apiUrl ?? DEFAULT_API_URL;

  const url = new URL(`${apiUrl}/ask`);

  url.searchParams.set('q', question);
  url.searchParams.set('topK', '3');

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    let errorMessage =
      `Erro HTTP ${response.status} ao consultar o assistente.`;

    try {
      const error =
        (await response.json()) as ApiError;

      if (Array.isArray(error.message)) {
        errorMessage = error.message.join(' ');
      } else if (typeof error.message === 'string') {
        errorMessage = error.message;
      }
    } catch {
      // Mantém a mensagem HTTP padrão.
    }

    throw new Error(errorMessage);
  }

  return (await response.json()) as AskResponse;
}
