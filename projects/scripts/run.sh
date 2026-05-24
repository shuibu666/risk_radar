#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_DIR"

PORT="${PORT:-${DEPLOY_RUN_PORT:-5000}}"

usage() {
  echo "Usage: $0 [-p port]"
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    -p|--port)
      if [ "$#" -lt 2 ]; then
        usage >&2
        exit 1
      fi
      PORT="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [ ! -f "dist/index.html" ]; then
  echo "Error: dist/index.html not found. Run scripts/build.sh first." >&2
  exit 1
fi

if [ -x ".venv/bin/python" ]; then
  exec .venv/bin/python -m uvicorn backend.agent_service.app:app --host 0.0.0.0 --port "$PORT"
elif [ -x ".venv/Scripts/python.exe" ]; then
  exec .venv/Scripts/python.exe -m uvicorn backend.agent_service.app:app --host 0.0.0.0 --port "$PORT"
fi

if command -v pnpm >/dev/null 2>&1; then
  exec pnpm exec serve dist -l "tcp://0.0.0.0:${PORT}"
elif command -v corepack >/dev/null 2>&1; then
  exec corepack pnpm exec serve dist -l "tcp://0.0.0.0:${PORT}"
elif command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT" --bind 0.0.0.0 --directory dist
elif command -v python >/dev/null 2>&1; then
  exec python -m http.server "$PORT" --bind 0.0.0.0 --directory dist
else
  echo "Error: pnpm/corepack or Python is required to serve dist/." >&2
  exit 1
fi
