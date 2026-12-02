#!/usr/bin/env bash
set -u

REPO_DIR="${DEVTAP_REPO_DIR:-/workspace/repo}"
RESTART_FILE="${DEVTAP_BACKEND_RESTART_FILE:-/workspace/backend_restart}"
DATA_DIR="${DEVTAP_DATA_DIR:-/workspace/data}"

log() {
  printf '[devtap-backend] %s\n' "$*"
}

mkdir -p "${DATA_DIR}"

while true; do
  if [ ! -x "${REPO_DIR}/node_modules/.bin/tsx" ] || [ ! -f "${REPO_DIR}/server/src/main.ts" ]; then
    log "esperando build del repositorio"
    sleep 5
    continue
  fi

  TOKEN="$(cat "${RESTART_FILE}" 2>/dev/null || true)"
  cd "${REPO_DIR}" || exit 1
  log "iniciando backend (${TOKEN:-sin-marca})"
  ./node_modules/.bin/tsx server/src/main.ts &
  PID=$!

  while kill -0 "${PID}" 2>/dev/null; do
    CURRENT="$(cat "${RESTART_FILE}" 2>/dev/null || true)"
    if [ "${CURRENT}" != "${TOKEN}" ]; then
      log "reiniciando por nuevo despliegue"
      kill "${PID}" 2>/dev/null || true
      wait "${PID}" 2>/dev/null || true
      break
    fi
    sleep 2
  done

  wait "${PID}" 2>/dev/null || true
  sleep 2
done
