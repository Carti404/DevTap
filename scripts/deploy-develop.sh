#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="${DEVTAP_REPO_DIR:-/workspace/repo}"
DEPLOY_ROOT="${DEVTAP_DEPLOY_ROOT:-/workspace}"
BRANCH="${DEVTAP_BRANCH:-develop}"
REPO_URL="${DEVTAP_REPO_URL:-https://github.com/Carti404/DevTap.git}"

log() {
  printf '[devtap-deploy] %s\n' "$*"
}

if [ ! -d "${REPO_DIR}/.git" ]; then
  log "clonando ${BRANCH}"
  rm -rf "${REPO_DIR}"
  git clone --branch "${BRANCH}" --depth 1 "${REPO_URL}" "${REPO_DIR}"
fi

cd "${REPO_DIR}"
git fetch --depth 1 origin "${BRANCH}"
git switch -C "${BRANCH}" FETCH_HEAD >/dev/null
COMMIT="$(git rev-parse HEAD)"
DEPLOYED_FILE="${DEPLOY_ROOT}/deployed_sha"
DEPLOYED="$(cat "${DEPLOYED_FILE}" 2>/dev/null || true)"

if [ "${COMMIT}" = "${DEPLOYED}" ]; then
  exit 0
fi

log "construyendo ${COMMIT}"
printf '%s\n' "preparing-${COMMIT}-$(date +%s)" > "${DEPLOY_ROOT}/backend_restart"
npm ci --no-audit --no-fund
npm run build

RELEASE_DIR="${DEPLOY_ROOT}/releases/${COMMIT}"
STAGING_DIR="${DEPLOY_ROOT}/releases/.${COMMIT}.tmp"
rm -rf "${STAGING_DIR}"
mkdir -p "${STAGING_DIR}"
cp -a dist/. "${STAGING_DIR}/"
rm -rf "${RELEASE_DIR}"
mv "${STAGING_DIR}" "${RELEASE_DIR}"

ln -sfn "releases/${COMMIT}" "${DEPLOY_ROOT}/current.tmp"
mv -T "${DEPLOY_ROOT}/current.tmp" "${DEPLOY_ROOT}/current"
test -f "${DEPLOY_ROOT}/current/index.html"
printf '%s\n' "${COMMIT}" > "${DEPLOYED_FILE}"
printf '%s\n' "${COMMIT}" > "${DEPLOY_ROOT}/backend_restart"
log "publicado ${COMMIT}"
