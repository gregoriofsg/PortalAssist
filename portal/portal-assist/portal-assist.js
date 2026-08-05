(function() {
  "use strict";
  const DEFAULT_API_URL = "http://localhost:3000/api";
  async function askPortal(question, signal) {
    const apiUrl = document.querySelector(
      "script[data-portal-assist]"
    )?.dataset.apiUrl ?? DEFAULT_API_URL;
    const url = new URL(`${apiUrl}/ask`);
    url.searchParams.set("q", question);
    url.searchParams.set("topK", "3");
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json"
      },
      signal
    });
    if (!response.ok) {
      let errorMessage = `Erro HTTP ${response.status} ao consultar o assistente.`;
      try {
        const error = await response.json();
        if (Array.isArray(error.message)) {
          errorMessage = error.message.join(" ");
        } else if (typeof error.message === "string") {
          errorMessage = error.message;
        }
      } catch {
      }
      throw new Error(errorMessage);
    }
    return await response.json();
  }
  const agentStyles = `
  :host {
    all: initial;
    font-family:
      Arial,
      Helvetica,
      sans-serif;

    --pa-primary: #1457a6;
    --pa-primary-dark: #0b3d78;
    --pa-surface: #ffffff;
    --pa-background: #f5f7fa;
    --pa-text: #1d2733;
    --pa-muted: #637083;
    --pa-border: #d8dee8;
    --pa-error: #a32929;
    --pa-shadow:
      0 18px 50px rgba(0, 0, 0, 0.22);
  }

  * {
    box-sizing: border-box;
  }

  button,
  textarea,
  a {
    font: inherit;
  }

  .pa-launcher {
    position: fixed;
    right: 24px;
    bottom: 24px;
    z-index: 2147483646;

    display: flex;
    align-items: center;
    justify-content: center;

    min-width: 64px;
    height: 56px;
    padding: 0 20px;

    border: 0;
    border-radius: 28px;

    background: var(--pa-primary);
    color: #fff;

    font-size: 15px;
    font-weight: 700;

    cursor: pointer;
    box-shadow: var(--pa-shadow);

    transition:
      transform 150ms ease,
      background 150ms ease;
  }

  .pa-launcher:hover {
    background: var(--pa-primary-dark);
    transform: translateY(-2px);
  }

  .pa-launcher:focus-visible {
    outline: 3px solid rgba(20, 87, 166, 0.3);
    outline-offset: 3px;
  }

  .pa-panel {
    position: fixed;
    right: 24px;
    bottom: 96px;
    z-index: 2147483647;

    display: flex;
    flex-direction: column;

    width: min(420px, calc(100vw - 32px));
    max-height: min(720px, calc(100vh - 128px));

    overflow: hidden;

    border: 1px solid var(--pa-border);
    border-radius: 16px;

    background: var(--pa-surface);
    color: var(--pa-text);

    box-shadow: var(--pa-shadow);

    opacity: 0;
    visibility: hidden;
    transform: translateY(12px) scale(0.98);

    transition:
      opacity 160ms ease,
      transform 160ms ease,
      visibility 160ms ease;
  }

  .pa-panel[data-open="true"] {
    opacity: 1;
    visibility: visible;
    transform: translateY(0) scale(1);
  }

  .pa-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    padding: 18px 20px;

    background: var(--pa-primary);
    color: #fff;
  }

  .pa-header-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .pa-title {
    margin: 0;

    font-size: 18px;
    font-weight: 700;
    line-height: 1.25;
  }

  .pa-subtitle {
    margin: 0;

    font-size: 12px;
    line-height: 1.4;
    opacity: 0.9;
  }

  .pa-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    width: 36px;
    height: 36px;

    border: 0;
    border-radius: 18px;

    background: rgba(255, 255, 255, 0.12);
    color: #fff;

    font-size: 22px;
    line-height: 1;

    cursor: pointer;
  }

  .pa-close:hover {
    background: rgba(255, 255, 255, 0.22);
  }

  .pa-content {
    display: flex;
    flex-direction: column;
    gap: 16px;

    min-height: 260px;
    padding: 20px;

    overflow-y: auto;

    background: var(--pa-background);
  }

  .pa-introduction {
    margin: 0;

    color: var(--pa-muted);

    font-size: 14px;
    line-height: 1.55;
  }

  .pa-form {
    display: flex;
    flex-direction: column;
    gap: 10px;

    padding: 16px;

    border-top: 1px solid var(--pa-border);

    background: var(--pa-surface);
  }

  .pa-input {
    width: 100%;
    min-height: 82px;
    max-height: 160px;
    padding: 12px 14px;

    resize: vertical;

    border: 1px solid var(--pa-border);
    border-radius: 10px;

    background: #fff;
    color: var(--pa-text);

    font-size: 14px;
    line-height: 1.5;
  }

  .pa-input:focus {
    border-color: var(--pa-primary);
    outline: 3px solid rgba(20, 87, 166, 0.12);
  }

  .pa-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .pa-hint {
    color: var(--pa-muted);

    font-size: 11px;
    line-height: 1.35;
  }

  .pa-submit {
    flex-shrink: 0;

    min-width: 92px;
    min-height: 42px;
    padding: 10px 18px;

    border: 0;
    border-radius: 9px;

    background: var(--pa-primary);
    color: #fff;

    font-size: 14px;
    font-weight: 700;

    cursor: pointer;
  }

  .pa-submit:hover {
    background: var(--pa-primary-dark);
  }

  .pa-submit:disabled {
    cursor: wait;
    opacity: 0.65;
  }

  .pa-status {
    display: flex;
    align-items: center;
    gap: 10px;

    padding: 14px;

    border: 1px solid var(--pa-border);
    border-radius: 10px;

    background: #fff;
    color: var(--pa-muted);

    font-size: 13px;
  }

  .pa-spinner {
    width: 18px;
    height: 18px;

    flex-shrink: 0;

    border: 2px solid #dce3ec;
    border-top-color: var(--pa-primary);
    border-radius: 50%;

    animation: pa-spin 800ms linear infinite;
  }

  @keyframes pa-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .pa-answer {
    padding: 16px;

    border: 1px solid var(--pa-border);
    border-radius: 12px;

    background: #fff;
  }

  .pa-answer-title,
  .pa-sources-title {
    margin: 0 0 10px;

    font-size: 15px;
    font-weight: 700;
  }

  .pa-answer-text {
    margin: 0;

    white-space: pre-wrap;

    color: var(--pa-text);

    font-size: 14px;
    line-height: 1.65;
  }

  .pa-insufficient {
    border-color: #e1c990;
    background: #fffaf0;
  }

  .pa-sources {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .pa-source {
    display: block;

    padding: 13px 14px;

    border: 1px solid var(--pa-border);
    border-radius: 10px;

    background: #fff;
    color: var(--pa-text);

    text-decoration: none;

    transition:
      border-color 130ms ease,
      transform 130ms ease;
  }

  .pa-source:hover {
    border-color: var(--pa-primary);
    transform: translateY(-1px);
  }

  .pa-source-title {
    display: block;

    color: var(--pa-primary);

    font-size: 14px;
    font-weight: 700;
    line-height: 1.4;
  }

  .pa-source-excerpt {
    display: -webkit-box;
    margin-top: 5px;
    overflow: hidden;

    color: var(--pa-muted);

    font-size: 12px;
    line-height: 1.45;

    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .pa-metrics {
    color: var(--pa-muted);

    font-size: 10px;
    text-align: right;
  }

  .pa-error {
    padding: 14px;

    border: 1px solid #e6b5b5;
    border-radius: 10px;

    background: #fff5f5;
    color: var(--pa-error);

    font-size: 13px;
    line-height: 1.5;
  }

  mark {
    padding: 0 2px;

    background: #fff0a6;
    color: inherit;
  }

  @media (max-width: 600px) {
    .pa-launcher {
      right: 16px;
      bottom: 16px;
    }

    .pa-panel {
      right: 16px;
      bottom: 84px;

      width: calc(100vw - 32px);
      max-height: calc(100vh - 108px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pa-launcher,
    .pa-panel,
    .pa-source {
      transition: none;
    }

    .pa-spinner {
      animation-duration: 1600ms;
    }
  }
`;
  class PortalAssistElement extends HTMLElement {
    shadow;
    panelElement;
    launcherElement;
    closeElement;
    formElement;
    inputElement;
    submitElement;
    contentElement;
    currentRequest;
    constructor() {
      super();
      this.shadow = this.attachShadow({
        mode: "open"
      });
    }
    connectedCallback() {
      this.render();
      this.bindEvents();
    }
    disconnectedCallback() {
      this.currentRequest?.abort();
    }
    render() {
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
      this.panelElement = this.getRequiredElement(
        ".pa-panel"
      );
      this.launcherElement = this.getRequiredElement(
        ".pa-launcher"
      );
      this.closeElement = this.getRequiredElement(
        ".pa-close"
      );
      this.formElement = this.getRequiredElement(
        ".pa-form"
      );
      this.inputElement = this.getRequiredElement(
        ".pa-input"
      );
      this.submitElement = this.getRequiredElement(
        ".pa-submit"
      );
      this.contentElement = this.getRequiredElement(
        ".pa-content"
      );
    }
    bindEvents() {
      this.launcherElement.addEventListener(
        "click",
        () => this.openPanel()
      );
      this.closeElement.addEventListener(
        "click",
        () => this.closePanel()
      );
      this.formElement.addEventListener(
        "submit",
        (event) => {
          event.preventDefault();
          void this.submitQuestion();
        }
      );
      this.inputElement.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Enter" && event.ctrlKey) {
            event.preventDefault();
            void this.submitQuestion();
          }
        }
      );
      document.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Escape") {
            this.closePanel();
          }
        }
      );
    }
    openPanel() {
      this.panelElement.dataset.open = "true";
      this.launcherElement.setAttribute(
        "aria-expanded",
        "true"
      );
      window.setTimeout(() => {
        this.inputElement.focus();
      }, 50);
    }
    closePanel() {
      this.panelElement.dataset.open = "false";
      this.launcherElement.setAttribute(
        "aria-expanded",
        "false"
      );
      this.launcherElement.focus();
    }
    async submitQuestion() {
      const question = this.inputElement.value.trim();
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
          controller.signal
        );
        this.renderAnswer(response);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const message = error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
        this.renderError(message);
      } finally {
        if (this.currentRequest === controller) {
          this.currentRequest = void 0;
          this.setLoading(false);
        }
      }
    }
    renderLoading(question) {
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
    renderAnswer(response) {
      const answerClass = response.sufficientContext ? "pa-answer" : "pa-answer pa-insufficient";
      const sourcesHtml = response.sufficientContext && response.sources.length > 0 ? this.renderSources(response) : "";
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
        response.metrics.totalMs
      )}
      </div>
    `;
    }
    renderSources(response) {
      const sources = response.sources.map((source) => {
        const targetUrl = source.sourceUrl || source.url;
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
      }).join("");
      return `
      <section class="pa-sources">
        <h3 class="pa-sources-title">
          Fontes consultadas
        </h3>

        ${sources}
      </section>
    `;
    }
    renderError(message) {
      this.contentElement.innerHTML = `
      <div
        class="pa-error"
        role="alert"
      >
        ${this.escapeHtml(message)}
      </div>
    `;
    }
    setLoading(loading) {
      this.submitElement.disabled = loading;
      this.inputElement.disabled = loading;
      this.submitElement.textContent = loading ? "Consultando..." : "Enviar";
    }
    sanitizeExcerpt(excerpt) {
      const escaped = this.escapeHtml(excerpt);
      return escaped.replaceAll("&lt;mark&gt;", "<mark>").replaceAll("&lt;/mark&gt;", "</mark>");
    }
    formatDuration(milliseconds) {
      if (milliseconds < 1e3) {
        return `${milliseconds} ms`;
      }
      return `${(milliseconds / 1e3).toFixed(1)} s`;
    }
    escapeHtml(value) {
      return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
    }
    escapeAttribute(value) {
      return this.escapeHtml(value);
    }
    getRequiredElement(selector) {
      const element = this.shadow.querySelector(selector);
      if (!element) {
        throw new Error(
          `Elemento obrigatório não encontrado: ${selector}`
        );
      }
      return element;
    }
  }
  const ELEMENT_NAME = "portal-assist-agent";
  if (!customElements.get(ELEMENT_NAME)) {
    customElements.define(
      ELEMENT_NAME,
      PortalAssistElement
    );
  }
  function initializeAgent() {
    if (document.querySelector(ELEMENT_NAME)) {
      return;
    }
    const agent = document.createElement(ELEMENT_NAME);
    document.body.appendChild(agent);
  }
  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializeAgent,
      { once: true }
    );
  } else {
    initializeAgent();
  }
})();
//# sourceMappingURL=portal-assist.js.map
