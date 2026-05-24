#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

# Activate virtualenv if it exists (created by uv/pip in setup.sh)
if [ -f ".venv/bin/activate" ]; then
  source ".venv/bin/activate"
fi

if ! command -v python3 >/dev/null 2>&1 && ! command -v python >/dev/null 2>&1; then
  echo "[run] Error: Python not available in this runtime"
  exit 1
fi

PY_CMD="python3"
if ! command -v python3 >/dev/null 2>&1; then
  PY_CMD="python"
fi

PORT=5000

usage() {
  echo "Usage: $0 -p <port>"
}

while getopts "p:h" opt; do
  case "$opt" in
    p)
      PORT="$OPTARG"
      ;;
    h)
      usage
      exit 0
      ;;
    \?)
      echo "Invalid option: -$OPTARG"
      usage
      exit 1
      ;;
  esac
done

export PORT
if [ -x ".venv/bin/python" ]; then
  exec .venv/bin/python -m uvicorn backend.agent_service.app:app --host 0.0.0.0 --port "$PORT"
elif [ -x ".venv/Scripts/python.exe" ]; then
  exec .venv/Scripts/python.exe -m uvicorn backend.agent_service.app:app --host 0.0.0.0 --port "$PORT"
else
  exec "$PY_CMD" -m uvicorn backend.agent_service.app:app --host 0.0.0.0 --port "$PORT"
fi
