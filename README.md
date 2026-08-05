# PortalAssist

> Framework de Indexação Semântica Automatizada para Portais Web utilizando Recuperação Lexical (BM25) e Modelos de Linguagem (LLMs).

![Status](https://img.shields.io/badge/status-MVP-success)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![NestJS](https://img.shields.io/badge/NestJS-11-red)
![Elasticsearch](https://img.shields.io/badge/Elasticsearch-8.17-yellow)
![License](https://img.shields.io/badge/license-MIT-green)

---

# Visão Geral

O **PortalAssist** é um framework desenvolvido como Trabalho de Conclusão da Pós-Graduação em Desenvolvimento Full Stack da PUCRS.

Seu objetivo é permitir que portais institucionais ofereçam um mecanismo de busca inteligente baseado em linguagem natural, sem necessidade de alterar o portal original.

A solução automatiza:

- extração do conteúdo textual das páginas;
- construção de um índice pesquisável utilizando BM25;
- interpretação semântica da pergunta do usuário por um Modelo de Linguagem (LLM);
- expansão automática da consulta;
- recuperação dos documentos mais relevantes;
- geração de respostas fundamentadas exclusivamente nas páginas recuperadas.

O resultado é um assistente capaz de compreender perguntas formuladas em linguagem natural e responder de forma amigável, sempre indicando as páginas utilizadas como fonte.

---

# Motivação

Portais institucionais frequentemente possuem centenas ou milhares de páginas distribuídas em diferentes níveis de navegação.

Embora mecanismos tradicionais de busca permitam localizar documentos por palavras-chave, normalmente eles apresentam limitações como:

- necessidade de conhecer previamente a terminologia utilizada pelo portal;
- retorno de grande quantidade de páginas pouco relevantes;
- dificuldade para localizar informações específicas;
- necessidade de interpretar manualmente diversos resultados.

O PortalAssist busca reduzir essas limitações utilizando Modelos de Linguagem apenas como mecanismo de interpretação da consulta e geração da resposta, preservando a recuperação lexical tradicional baseada em BM25.

---

# Arquitetura

```text
                 Portal Web

                      │
                      ▼

            Extrator HTML

                      │
                      ▼

             Normalização

                      │
                      ▼

      Elasticsearch (BM25)

                      │
                      ▼

              API NestJS

                      │
                      ▼

            Modelo de Linguagem
               (Qwen / Ollama)

                      │
                      ▼

       Agente Web (Shadow DOM)

                      │
                      ▼

                 Usuário
```

A arquitetura foi concebida para manter baixo acoplamento entre os componentes, permitindo que o agente seja incorporado em diferentes portais sem necessidade de modificar sua implementação.

---

# Tecnologias utilizadas

## Backend

- NestJS
- TypeScript
- Elasticsearch
- BM25
- REST API

## Inteligência Artificial

- Ollama
- Qwen 3
- Prompt Engineering

## Frontend

- TypeScript
- Vite
- Shadow DOM
- Web Components

## Infraestrutura

- Docker
- Docker Compose
- Nginx

---

# Estrutura do projeto

```
PortalAssist/

├── apps
│   ├── agent
│   └── api
│
├── portal
│
├── datasets
│
├── docs
│
├── docker-compose.yml
│
└── README.md
```

## apps/api

API REST responsável por:

- indexação das páginas;
- pesquisa BM25;
- expansão de consultas;
- geração de respostas fundamentadas.

---

## apps/agent

Agente Web baseado em Shadow DOM.

É responsável pela interface apresentada ao usuário e comunicação com a API.

---

## portal

Portal HTML utilizado durante os experimentos.

Neste projeto foi utilizado um conjunto de páginas do portal institucional da PUCRS.

---

## datasets

Conjunto de perguntas utilizado para avaliação experimental.

---

## docs

Documentação complementar.

Inclui:

- vídeo de demonstração;
- capturas de tela;
- diagramas.

---

# Fluxo de funcionamento

```
Pergunta

        │

        ▼

LLM interpreta intenção

        │

        ▼

Expansão automática

        │

        ▼

BM25 recupera Top-k

        │

        ▼

LLM recebe somente os documentos

        │

        ▼

Resposta fundamentada

        │

        ▼

Fontes utilizadas
```

---

# Experimentos

O trabalho compara três abordagens distintas.

## Experimento A

Busca lexical tradicional.

```
Pergunta

↓

BM25

↓

Resultados
```

---

## Experimento B

Busca lexical com expansão semântica.

```
Pergunta

↓

LLM

↓

Consulta expandida

↓

BM25

↓

Resultados
```

---

## Experimento C

Resposta fundamentada utilizando Recuperação Aumentada (RAG).

```
Pergunta

↓

LLM

↓

Consulta expandida

↓

BM25

↓

Top-k

↓

LLM

↓

Resposta amigável

↓

Fontes
```

---

# Exemplo

Pergunta:

> Quero mudar de outra faculdade para a PUCRS.

O usuário não utiliza a palavra **transferência**, presente no portal.

O sistema:

1. identifica a intenção;
2. gera palavras-chave;
3. recupera as páginas relevantes;
4. responde em linguagem natural;
5. apresenta as páginas utilizadas como fonte.

---

# Demonstração

A demonstração do MVP encontra-se em:

```
docs/video/
```

O vídeo apresenta:

- comparação entre busca tradicional e PortalAssist;
- perguntas em linguagem natural;
- recuperação das páginas;
- resposta fundamentada;
- navegação até as fontes.

---

# Como executar

## Elasticsearch

```bash
docker compose up -d
```

---

## API

```bash
cd apps/api

npm install

npm run start:dev
```

---

## Agente

```bash
cd apps/agent

npm install

npm run build
```

---

## Portal

Abrir:

```
http://localhost:8005/Portal%20_%20Home%20_%20PUCRS.html
```

---

# Endpoints

## Indexação

```
POST /api/index
```

---

## Busca lexical

```
GET /api/search?q=...
```

---

## Busca expandida

```
GET /api/search/expanded?q=...
```

---

## Assistente

```
GET /api/ask?q=...
```

---

# Limitações

O MVP foi desenvolvido com foco em validação da proposta.

Não foram implementados:

- autenticação;
- controle de usuários;
- histórico de conversas;
- atualização incremental do índice;
- múltiplos domínios simultâneos;
- banco vetorial.

---

# Trabalhos futuros

Possíveis evoluções incluem:

- indexação incremental;
- suporte a múltiplos portais;
- utilização de embeddings;
- reranqueamento híbrido;
- geração automática de FAQ;
- integração com sistemas corporativos;
- cache semântico;
- monitoramento e métricas.

---

# Licença

MIT License.

---

# Autor

Fabio da Silva Gregorio

Trabalho desenvolvido como requisito parcial para conclusão da Pós-Graduação em Desenvolvimento Full Stack da Pontifícia Universidade Católica do Rio Grande do Sul (PUCRS).

---

# Referência

**PortalAssist: Framework de Indexação Semântica Automatizada para Portais Web utilizando Recuperação Lexical e Modelos de Linguagem.**
