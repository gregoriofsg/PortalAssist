export const agentStyles = `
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
