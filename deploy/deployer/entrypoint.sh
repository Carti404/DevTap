#!/usr/bin/env bash
set -u

REPO_DIR="${DEVTAP_REPO_DIR:-/workspace/repo}"
BRANCH="${DEVTAP_BRANCH:-develop}"
REPO_URL="${DEVTAP_REPO_URL:-https://github.com/Carti404/DevTap.git}"
INTERVAL="${DEVTAP_POLL_INTERVAL:-30}"

log() {
  printf '[devtap-deployer] %s\n' "$*"
}

if [ ! -d "${REPO_DIR}/.git" ]; then
  log "clonando ${BRANCH}"
  rm -rf "${REPO_DIR}"
  git clone --branch "${BRANCH}" --depth 1 "${REPO_URL}" "${REPO_DIR}"
fi

while true; do
  if [ -f "${REPO_DIR}/scripts/deploy-develop.sh" ]; then
    cp "${REPO_DIR}/scripts/deploy-develop.sh" /tmp/devtap-deploy-develop.sh
    bash /tmp/devtap-deploy-develop.sh || log "despliegue fallido; se reintenta"
  else
    log "esperando scripts/deploy-develop.sh"
  fi
  sleep "${INTERVAL}"
done
