#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

export PORT=5000

fuser -k 5000/tcp 2>/dev/null || true
sleep 1

if command -v pnpm >/dev/null 2>&1; then
  exec pnpm exec vite --host 0.0.0.0 --port 5000
elif command -v corepack >/dev/null 2>&1; then
  exec corepack pnpm exec vite --host 0.0.0.0 --port 5000
else
  echo "Error: pnpm or corepack is required for preview." >&2
  exit 1
fi
