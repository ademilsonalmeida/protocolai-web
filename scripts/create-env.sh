#!/usr/bin/env bash
# Cria o .env local com um segredo aleatório. Nunca sobrescreve um arquivo existente.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -e .env ]]; then
  echo ".env já existe; nada foi alterado."
  exit 0
fi

umask 077
sed "s/^SESSION_SECRET=$/SESSION_SECRET=$(openssl rand -hex 32)/" .env.example > .env
echo ".env criado."
