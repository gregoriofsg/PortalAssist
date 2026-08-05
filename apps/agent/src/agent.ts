import { askPortal, AskResponse } from './api-client';
import { agentStyles } from './agent.css';

class PortalAssistElement extends HTMLElement {
  private readonly shadow: ShadowRoot;

  private panelElement!: HTMLElement;
  private launcherElement!: HTMLButtonElement;
  private closeElement!: HTMLButtonElement;
  private formElement!: HTMLFormElement;
  private inputElement!: HTMLTextAreaElement;
  private submitElement!: HTMLButtonElement;
  private contentElement!: HTMLElement;

  private currentRequest?: AbortController;

  constructor() {
    super();

    this.shadow = this.attachShadow({
      mode: 'open',
    });
  }

  connectedCallback(): void {
    this.render();
    this.bindEvents();
  }

  disconnectedCallback(): void {
    this.currentRequest?.abort();
  }

  private render(): void {
    this.shadow.innerHTML = `
      <style>${agentStyles}</style>

      <button
        class="pa-launcher"
        type="button"
        aria-label="Abrir assistente do portal"
        aria-expanded="false"
      >
        Pergunte à PUCRS
      </button>

      <section
        class="pa-panel"
        data-open="false"
        role="dialog"
        aria-modal="false"
        aria-labelledby="pa-title"
      >
        <header class="pa-header">
          <div class="pa-header-text">
            <h2
              id="pa-title"
              class="pa-title"
            >
              Assistente do Portal
            </h2>

            <p class="pa-subtitle">
              Respostas baseadas nas páginas da PUCRS
            </p>
          </div>

          <button
            class="pa-close"
            type="button"
            aria-label="Fechar assistente"
          >
            ×
          </button>
        </header>

        <main
          class="pa-content"
          aria-live="polite"
        >
          <p class="pa-introduction">
            Faça uma pergunta em linguagem natural.
            A resposta será gerada com base nas páginas
            encontradas no portal.
          </p>
        </main>

        <form class="pa-form">
          <label
            for="pa-question"
            class="pa-hint"
          >
            Sua pergunta
          </label>

          <textarea
            id="pa-question"
            class="pa-input"
            name="question"
            placeholder="Ex.: Como posso transferir meu curso para a PUCRS?"
            required
          ></textarea>

          <div class="pa-actions">
            <span class="pa-hint">
              Pressione Ctrl + Enter para enviar
            </span>

            <button
              class="pa-submit"
              type="submit"
            >
              Enviar
            </button>
          </div>
        </form>
      </section>
    `;

    this.panelElement =
      this.getRequiredElement<HTMLElement>(
        '.pa-panel',
      );

    this.launcherElement =
      this.getRequiredElement<HTMLButtonElement>(
        '.pa-launcher',
      );

    this.closeElement =
      this.getRequiredElement<HTMLButtonElement>(
        '.pa-close',
      );

    this.formElement =
      this.getRequiredElement<HTMLFormElement>(
        '.pa-form',
      );

    this.inputElement =
      this.getRequiredElement<HTMLTextAreaElement>(
        '.pa-input',
      );

    this.submitElement =
      this.getRequiredElement<HTMLButtonElement>(
        '.pa-submit',
      );

    this.contentElement =
      this.getRequiredElement<HTMLElement>(
        '.pa-content',
      );
  }

  private bindEvents(): void {
    this.launcherElement.addEventListener(
      'click',
      () => this.openPanel(),
    );

    this.closeElement.addEventListener(
      'click',
      () => this.closePanel(),
    );

    this.formElement.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        void this.submitQuestion();
      },
    );

    this.inputElement.addEventListener(
      'keydown',
      (event) => {
        if (
          event.key === 'Enter' &&
          event.ctrlKey
        ) {
          event.preventDefault();
          void this.submitQuestion();
        }
      },
    );

    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') {
          this.closePanel();
        }
      },
    );
  }

  private openPanel(): void {
    this.panelElement.dataset.open = 'true';

    this.launcherElement.setAttribute(
      'aria-expanded',
      'true',
    );

    window.setTimeout(() => {
      this.inputElement.focus();
    }, 50);
  }

  private closePanel(): void {
    this.panelElement.dataset.open = 'false';

    this.launcherElement.setAttribute(
      'aria-expanded',
      'false',
    );

    this.launcherElement.focus();
  }

  private async submitQuestion(): Promise<void> {
    const question =
      this.inputElement.value.trim();

    if (!question) {
      this.inputElement.focus();
      return;
    }

    this.currentRequest?.abort();

    const controller = new AbortController();

    this.currentRequest = controller;

    this.setLoading(true);
    this.renderLoading(question);

    try {
      const response = await askPortal(
        question,
        controller.signal,
      );

      this.renderAnswer(response);
    } catch (error: unknown) {
      if (
        error instanceof DOMException &&
        error.name === 'AbortError'
      ) {
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : 'Ocorreu um erro inesperado.';

      this.renderError(message);
    } finally {
      if (this.currentRequest === controller) {
        this.currentRequest = undefined;
        this.setLoading(false);
      }
    }
  }

  private renderLoading(
    question: string,
  ): void {
    this.contentElement.innerHTML = `
      <div class="pa-status">
        <span
          class="pa-spinner"
          aria-hidden="true"
        ></span>

        <span>
          Pesquisando o portal para responder:
          <strong>${this.escapeHtml(question)}</strong>
        </span>
      </div>
    `;
  }

  private renderAnswer(
    response: AskResponse,
  ): void {
    const answerClass =
      response.sufficientContext
        ? 'pa-answer'
        : 'pa-answer pa-insufficient';

    const sourcesHtml =
      response.sufficientContext &&
      response.sources.length > 0
        ? this.renderSources(response)
        : '';

    this.contentElement.innerHTML = `
      <article class="${answerClass}">
        <h3 class="pa-answer-title">
          Resposta
        </h3>

        <p class="pa-answer-text">
          ${this.escapeHtml(response.answer)}
        </p>
      </article>

      ${sourcesHtml}

      <div class="pa-metrics">
        Respondido em
        ${this.formatDuration(
          response.metrics.totalMs,
        )}
      </div>
    `;
  }

  private renderSources(
    response: AskResponse,
  ): string {
    const sources = response.sources
      .map((source) => {
        const targetUrl =
          source.sourceUrl || source.url;

        return `
          <a
            class="pa-source"
            href="${this.escapeAttribute(targetUrl)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="pa-source-title">
              Fonte ${source.rank}:
              ${this.escapeHtml(source.title)}
            </span>

            <span class="pa-source-excerpt">
              ${this.sanitizeExcerpt(source.excerpt)}
            </span>
          </a>
        `;
      })
      .join('');

    return `
      <section class="pa-sources">
        <h3 class="pa-sources-title">
          Fontes consultadas
        </h3>

        ${sources}
      </section>
    `;
  }

  private renderError(
    message: string,
  ): void {
    this.contentElement.innerHTML = `
      <div
        class="pa-error"
        role="alert"
      >
        ${this.escapeHtml(message)}
      </div>
    `;
  }

  private setLoading(
    loading: boolean,
  ): void {
    this.submitElement.disabled = loading;

    this.inputElement.disabled = loading;

    this.submitElement.textContent =
      loading ? 'Consultando...' : 'Enviar';
  }

  private sanitizeExcerpt(
    excerpt: string,
  ): string {
    const escaped =
      this.escapeHtml(excerpt);

    return escaped
      .replaceAll('&lt;mark&gt;', '<mark>')
      .replaceAll('&lt;/mark&gt;', '</mark>');
  }

  private formatDuration(
    milliseconds: number,
  ): string {
    if (milliseconds < 1000) {
      return `${milliseconds} ms`;
    }

    return `${(
      milliseconds / 1000
    ).toFixed(1)} s`;
  }

  private escapeHtml(
    value: string,
  ): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  private escapeAttribute(
    value: string,
  ): string {
    return this.escapeHtml(value);
  }

  private getRequiredElement<
    T extends Element,
  >(selector: string): T {
    const element =
      this.shadow.querySelector<T>(selector);

    if (!element) {
      throw new Error(
        `Elemento obrigatório não encontrado: ${selector}`,
      );
    }

    return element;
  }
}

const ELEMENT_NAME = 'portal-assist-agent';

if (!customElements.get(ELEMENT_NAME)) {
  customElements.define(
    ELEMENT_NAME,
    PortalAssistElement,
  );
}

function initializeAgent(): void {
  if (
    document.querySelector(ELEMENT_NAME)
  ) {
    return;
  }

  const agent =
    document.createElement(ELEMENT_NAME);

  document.body.appendChild(agent);
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded',
    initializeAgent,
    { once: true },
  );
} else {
  initializeAgent();
}
