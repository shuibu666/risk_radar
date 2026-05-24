#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

run_pnpm() {
  if command -v pnpm >/dev/null 2>&1; then
    pnpm "$@"
  elif command -v corepack >/dev/null 2>&1; then
    corepack pnpm "$@"
  else
    return 127
  fi
}

# Build frontend (if Node.js is available; otherwise rely on pre-built dist/)
if run_pnpm --version >/dev/null 2>&1; then
  echo "[setup] Building frontend..."
  run_pnpm install
  run_pnpm build
elif [ -d "dist" ] && [ -f "dist/index.html" ]; then
  echo "[setup] Node.js not available, using pre-built dist/"
else
  echo "[setup] Error: Node.js not available and dist/ not pre-built"
  exit 1
fi

# Install backend dependencies
echo "[setup] Installing backend dependencies..."
if ! command -v python3 >/dev/null 2>&1 && ! command -v python >/dev/null 2>&1; then
  echo "[setup] Warning: Python not available in this runtime, skipping backend install"
  exit 0
fi

PY_CMD="python3"
if ! command -v python3 >/dev/null 2>&1; then
  PY_CMD="python"
fi

venv_python() {
  if [ -x ".venv/bin/python" ]; then
    echo ".venv/bin/python"
  elif [ -x ".venv/Scripts/python.exe" ]; then
    echo ".venv/Scripts/python.exe"
  else
    return 1
  fi
}

if command -v uv >/dev/null 2>&1 && [ -f "pyproject.toml" ]; then
  uv venv .venv
  VENV_PY="$(venv_python)"
  uv pip install --python "$VENV_PY" -e .
elif command -v "$PY_CMD" >/dev/null 2>&1; then
  "$PY_CMD" -m venv .venv
  VENV_PY="$(venv_python)"
  "$VENV_PY" -m pip install --upgrade pip
  if [ -f "requirements.txt" ]; then
    "$VENV_PY" -m pip install -r requirements.txt
  else
    "$VENV_PY" -m pip install -e .
  fi
else
  echo "[setup] Warning: no Python installer found, skipping backend install"
fi
