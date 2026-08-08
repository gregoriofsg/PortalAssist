# PortalAssist

> Framework de indexação semântica automatizada para portais web utilizando recuperação lexical (BM25) e modelos de linguagem (LLMs).

![Status](https://img.shields.io/badge/status-MVP-success)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![NestJS](https://img.shields.io/badge/NestJS-11-red)
![Elasticsearch](https://img.shields.io/badge/Elasticsearch-8.17-yellow)
![License](https://img.shields.io/badge/license-MIT-green)

## Visão geral

O **PortalAssist** é um framework desenvolvido como Trabalho de Conclusão da Pós-Graduação em Desenvolvimento Full Stack da Pontifícia Universidade Católica do Rio Grande do Sul (PUCRS).

Seu objetivo é adicionar a portais institucionais um mecanismo de consulta em linguagem natural sem substituir a estrutura de navegação nem o mecanismo de pesquisa já existente. Para demonstrar a proposta, foi construído um Produto Mínimo Viável (MVP) integrado a um portal de demonstração composto por um conjunto selecionado de páginas públicas da PUCRS.

A solução realiza o seguinte fluxo:

1. extrai o conteúdo textual de páginas HTML;
2. normaliza o conteúdo e preserva metadados como título e URL;
3. constrói um índice lexical no Elasticsearch;
4. interpreta e expande a pergunta com um modelo de linguagem;
5. recupera os documentos mais relevantes utilizando BM25;
6. gera uma resposta fundamentada nos documentos recuperados; e
7. apresenta ao usuário os links das páginas utilizadas como fonte.

O modelo de linguagem não é utilizado como fonte independente de conhecimento. Ele atua na interpretação da consulta e na organização das informações recuperadas, enquanto o mecanismo lexical mantém a resposta vinculada ao conteúdo efetivamente indexado.

## Motivação

Portais institucionais frequentemente reúnem grande quantidade de páginas, documentos e serviços distribuídos em diferentes níveis de navegação. Mesmo quando a informação está disponível, o usuário pode não conhecer a terminologia adotada pela instituição.

Uma pessoa interessada em transferência acadêmica, por exemplo, pode perguntar:

> Quero mudar de outra faculdade para a PUCRS.

Entretanto, as páginas do portal podem utilizar expressões como **transferência** ou **formas de ingresso**. Uma pesquisa exclusivamente lexical pode não estabelecer essa correspondência quando a consulta e o documento empregam termos diferentes.

O PortalAssist utiliza um modelo de linguagem como camada de interpretação sobre a recuperação BM25. A proposta preserva a simplicidade e a rastreabilidade da busca lexical, acrescentando a capacidade de compreender consultas formuladas em linguagem natural.

## Escopo do MVP

O MVP contempla:

- portal web de demonstração;
- extração automática de páginas HTML;
- limpeza e normalização do conteúdo;
- associação entre o conteúdo extraído e sua URL de origem;
- indexação no Elasticsearch;
- recuperação lexical utilizando BM25;
- expansão de consultas com modelo de linguagem;
- geração de respostas fundamentadas;
- apresentação das páginas utilizadas como fonte;
- agente web integrado por Shadow DOM; e
- execução dos componentes com Docker Compose.

Não fazem parte do escopo atual autenticação, autorização, gestão de múltiplos usuários, processamento distribuído, alta disponibilidade, atualização incremental do índice ou busca vetorial.

## Arquitetura

```mermaid
flowchart TB
    Portal[Portal Web] --> Indexador[Extrator e Indexador]
    Indexador --> ES[Elasticsearch - BM25]

    Usuario[Usuário] --> Agente[Agente Web - Shadow DOM]
    Agente --> API[API REST - NestJS]
    API --> Expansao[LLM - Expansão da consulta]
    Expansao --> ES
    ES --> API
    API --> Resposta[LLM - Resposta fundamentada]
    Resposta --> API
    API --> Agente
```

A arquitetura separa as responsabilidades de extração, indexação, recuperação, integração com o modelo de linguagem e apresentação da interface. Essa separação reduz o acoplamento entre os componentes e facilita sua substituição ou evolução.

O agente é implementado como um Web Component com Shadow DOM, reduzindo conflitos de estrutura e estilos com o portal hospedeiro. A API REST coordena a expansão da consulta, a recuperação documental e a geração da resposta.

## Tecnologias utilizadas

### Backend e recuperação da informação

- NestJS;
- TypeScript;
- Elasticsearch 8.17;
- BM25; e
- API REST.

### Modelo de linguagem

- Ollama;
- Qwen 3; e
- prompts estruturados para expansão e geração fundamentada.

### Frontend

- TypeScript;
- Vite;
- Web Components; e
- Shadow DOM.

### Infraestrutura

- Docker;
- Docker Compose; e
- Nginx.

## Estrutura do projeto

```text
PortalAssist/
├── apps/
│   ├── agent/
│   ├── api/
│   └── indexer/
├── datasets/
├── docs/
│   └── videos/
│       └── PortalAssist-Demonstrativo.mp4
├── portal/
├── scripts/
├── docker-compose.yml
├── package.json
├── README.md
└── LICENSE
```

### `apps/api`

API REST responsável por coordenar:

- indexação das páginas;
- recuperação lexical por BM25;
- expansão das consultas;
- geração de respostas fundamentadas; e
- apresentação das fontes recuperadas.

### `apps/agent`

Agente web responsável pela interface de consulta e pela comunicação com a API. O componente utiliza Shadow DOM para reduzir interferências entre seus estilos e os estilos do portal.

### `apps/indexer`

Componente responsável por percorrer as páginas HTML, extrair o conteúdo relevante, normalizar os documentos e prepará-los para indexação.

### `portal`

Portal utilizado na demonstração do MVP. Seu conteúdo foi construído a partir de um conjunto reduzido de páginas públicas da PUCRS.

### `datasets`

Arquivos relacionados à preparação e ao registro da validação da solução. A versão final do trabalho realizou uma validação funcional qualitativa baseada em uma consulta representativa.

### `docs`

Documentação complementar, diagramas, capturas e vídeo demonstrativo do projeto.

### `scripts`

Recursos auxiliares utilizados na preparação, construção e execução da solução.

## Fluxo de consulta

```text
Pergunta em linguagem natural
            ↓
Interpretação e expansão pelo LLM
            ↓
Recuperação lexical por BM25
            ↓
Documentos mais relevantes
            ↓
Geração de resposta fundamentada
            ↓
Resposta e links das fontes
```

Caso os documentos recuperados não contenham informação suficiente, a aplicação deve informar essa limitação em vez de apresentar uma resposta sem sustentação no conteúdo indexado.

## Validação funcional

A validação final foi realizada como um estudo de caso demonstrativo e qualitativo. Não se tratou de um experimento estatístico nem de uma comparação controlada entre mecanismos executados sobre bases idênticas.

A mesma consulta foi realizada no portal original da PUCRS e no PortalAssist:

> Quero mudar de outra faculdade para a PUCRS.

### Resultado observado

| Critério | Portal original da PUCRS | PortalAssist |
|---|---|---|
| Resultado apresentado | Nenhum resultado encontrado | Resposta relacionada ao ingresso por transferência |
| Resposta informativa sobre a necessidade | Não | Sim |
| Indicação das páginas utilizadas como fonte | Não | Sim |
| Possibilidade de verificar a origem da informação | Não aplicável, pois não houve resultado | Sim, por meio dos links apresentados |

No caso demonstrado, a expansão da consulta permitiu associar a expressão “mudar de outra faculdade” ao conceito institucional de transferência. O BM25 recuperou conteúdo pertinente, e o modelo de linguagem produziu uma resposta fundamentada acompanhada das fontes.

Esse resultado evidencia o funcionamento integrado do MVP para a consulta analisada. Entretanto, por envolver uma única pergunta, um conjunto reduzido de páginas e mecanismos com bases e configurações distintas, não permite afirmar superioridade geral nem ganho estatisticamente significativo.

## Vídeo demonstrativo

O vídeo registra a validação funcional e está disponível em:

**[Assistir ao vídeo demonstrativo](docs/videos/PortalAssist-Demonstrativo.mp4)**

Caminho no repositório:

```text
docs/videos/PortalAssist-Demonstrativo.mp4
```

O vídeo apresenta:

- a consulta realizada no portal original da PUCRS;
- a mensagem de ausência de resultados;
- o envio da mesma pergunta ao PortalAssist;
- a resposta relacionada ao ingresso por transferência; e
- os links das páginas utilizadas como fonte.

## Como executar

### Pré-requisitos

- Docker;
- Docker Compose;
- Node.js e npm, caso os componentes sejam executados fora dos contêineres; e
- Ollama com o modelo de linguagem utilizado pelo projeto.

### Inicializar os serviços

Na raiz do projeto, execute:

```bash
docker compose up -d
```

### Executar a API em modo de desenvolvimento

```bash
cd apps/api
npm install
npm run start:dev
```

### Construir o agente web

```bash
cd apps/agent
npm install
npm run build
```

### Acessar o portal de demonstração

```text
http://localhost:8005/Portal%20_%20Home%20_%20PUCRS.html
```

> As portas, variáveis e dependências devem seguir os arquivos de configuração fornecidos no repositório.

## Endpoints principais

### Indexação

```http
POST /api/index
```

### Busca lexical

```http
GET /api/search?q=...
```

### Busca com expansão da consulta

```http
GET /api/search/expanded?q=...
```

### Assistente

```http
GET /api/ask?q=...
```

## Limitações

O MVP não contempla:

- autenticação e autorização;
- controle e gestão de usuários;
- histórico de conversas;
- atualização incremental do índice;
- processamento distribuído e alta disponibilidade;
- suporte simultâneo a múltiplos domínios;
- busca vetorial; e
- avaliação quantitativa com métricas como precisão, MRR e latência média.

A qualidade das respostas depende da qualidade do conteúdo indexado, da recuperação dos documentos pertinentes e da capacidade do modelo de linguagem de interpretar e sintetizar as informações recuperadas.

## Trabalhos futuros

Possíveis evoluções incluem:

- indexação incremental;
- suporte a múltiplos portais;
- avaliação com um conjunto ampliado de perguntas;
- métricas quantitativas de recuperação e desempenho;
- recuperação híbrida com busca lexical e vetorial;
- reranqueamento dos resultados;
- cache de consultas e respostas; e
- monitoramento dos componentes.

## Licença

Este projeto é disponibilizado sob a [Licença MIT](LICENSE).

## Autor

**Fabio da Silva Gregorio**

Trabalho desenvolvido como requisito parcial para conclusão da Pós-Graduação em Desenvolvimento Full Stack da Pontifícia Universidade Católica do Rio Grande do Sul (PUCRS).

## Referência

GREGORIO, Fabio da Silva. **PortalAssist: Framework de Indexação Semântica Automatizada para Portais Web utilizando Recuperação Lexical e Modelos de Linguagem**. 2026. Disponível em: https://github.com/gregoriofsg/PortalAssist.
