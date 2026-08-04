#!/usr/bin/env bash

set -euo pipefail

ELASTICSEARCH_URL="${ELASTICSEARCH_URL:-http://localhost:9200}"
INDEX_NAME="${ELASTICSEARCH_INDEX:-portal-pages}"

if ! curl --silent --fail "${ELASTICSEARCH_URL}" >/dev/null; then
  echo "Erro: Elasticsearch não está disponível em ${ELASTICSEARCH_URL}."
  exit 1
fi

if curl --silent --fail \
  "${ELASTICSEARCH_URL}/${INDEX_NAME}" >/dev/null; then
  echo "O índice '${INDEX_NAME}' já existe."
  exit 0
fi

curl --fail-with-body \
  --request PUT \
  "${ELASTICSEARCH_URL}/${INDEX_NAME}?pretty" \
  --header "Content-Type: application/json" \
  --data '{
    "settings": {
      "number_of_shards": 1,
      "number_of_replicas": 0
    },
    "mappings": {
      "dynamic": "strict",
      "properties": {
        "id": { "type": "keyword" },
        "title": { "type": "text" },
        "headings": { "type": "text" },
        "content": { "type": "text" },
        "url": { "type": "keyword" },
        "sourceUrl": { "type": "keyword" },
        "sourcePath": { "type": "keyword" },
        "indexedAt": { "type": "date" }
      }
    }
  }'

echo
echo "Índice '${INDEX_NAME}' criado com sucesso."
