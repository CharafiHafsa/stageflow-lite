#!/usr/bin/env bash

set -Eeuo pipefail

# Deployment configuration
readonly IMAGE_NAME="ghcr.io/charafihafsa/stageflow-lite"
readonly COMPOSE_FILE="compose.production.yaml"
readonly PROJECT_NAME="stageflow-production"
readonly APP_CONTAINER="${PROJECT_NAME}-app-1"
readonly HEALTH_URL="http://127.0.0.1:3001/api/health"
readonly HEALTH_TIMEOUT=90

# Resolve repository root regardless of the current directory
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
readonly ROOT_DIR
cd "$ROOT_DIR"

# Validate input
if [[ $# -ne 1 ]]; then
    echo "Usage: $0 <40-character-git-commit-sha>"
    exit 1
fi

COMMIT_SHA="$1"

if [[ ! "$COMMIT_SHA" =~ ^[a-f0-9]{40}$ ]]; then
    echo "ERROR: Invalid Git commit SHA."
    exit 1
fi

NEW_IMAGE="${IMAGE_NAME}:sha-${COMMIT_SHA}"

# Compose needs APP_IMAGE even for management commands
export APP_IMAGE="$NEW_IMAGE"

compose() {
    docker compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" "$@"
}

get_current_digest() {
    local image_id
    image_id="$(docker inspect "$APP_CONTAINER" \
        --format '{{.Image}}')"
    docker image inspect "$image_id" \
        --format '{{index .RepoDigests 0}}'
}

echo "======================================"
echo " StageFlow Lite - Production Deployment"
echo "======================================"
echo "Target image: $NEW_IMAGE"

# Verify current deployment
if ! docker inspect "$APP_CONTAINER" >/dev/null 2>&1; then
    echo "ERROR: Existing application container not found."
    exit 1
fi

PREVIOUS_IMAGE="$(docker inspect "$APP_CONTAINER" --format '{{.Config.Image}}')"
PREVIOUS_DIGEST="$(get_current_digest)"

if [[ -z "$PREVIOUS_DIGEST" || "$PREVIOUS_DIGEST" == "<no value>" ]]; then
    echo "ERROR: Cannot determine previous image digest."
    exit 1
fi

echo "Previous image: $PREVIOUS_IMAGE"
echo "Previous digest: $PREVIOUS_DIGEST"

if [[ "$PREVIOUS_IMAGE" == "$NEW_IMAGE" ]]; then
    echo "Target image is already deployed."
    exit 0
fi

# Pull the requested image
echo "Pulling target image..."
docker pull "$NEW_IMAGE"

# Save exact registry digest for rollback
NEW_DIGEST="$(docker image inspect "$NEW_IMAGE" \
    --format '{{index .RepoDigests 0}}')"

if [[ -z "$NEW_DIGEST" || "$NEW_DIGEST" == "<no value>" ]]; then
    echo "ERROR: Cannot determine target image digest."
    exit 1
fi

echo "Target digest: $NEW_DIGEST"


# Rollback function: restore the exact previous image digest
rollback() {
    echo "======================================"
    echo "DEPLOYMENT FAILED - STARTING ROLLBACK"
    echo "======================================"

    export APP_IMAGE="$PREVIOUS_DIGEST"

    if ! compose up -d --no-deps app; then
        echo "CRITICAL: Could not restore the previous application."
        return 2
    fi

    echo "Waiting for previous application health..."
    local deadline=$((SECONDS + HEALTH_TIMEOUT))

    while (( SECONDS < deadline )); do
        local status
        status="$(docker inspect "$APP_CONTAINER" \
            --format '{{.State.Health.Status}}' 2>/dev/null || true)"

        if [[ "$status" == "healthy" ]] &&
           curl --fail --silent "$HEALTH_URL" >/dev/null; then
            echo "ROLLBACK SUCCESSFUL."
            echo "Previous application is healthy."
            return 0
        fi

        sleep 3
    done

    echo "CRITICAL: Rollback health verification failed."
    echo "Previous image: $PREVIOUS_DIGEST"
    return 2
}

# Deploy only the application
echo "Starting deployment..."

if ! compose up -d --no-deps app; then
    echo "ERROR: Compose failed to start the new application."

    if rollback; then
        exit 1
    else
        exit 2
    fi
fi

# Wait for application health
echo "Waiting for application health..."
DEADLINE=$((SECONDS + HEALTH_TIMEOUT))
HEALTHY=false

while (( SECONDS < DEADLINE )); do
    STATUS="$(docker inspect "$APP_CONTAINER" \
        --format '{{.State.Health.Status}}' 2>/dev/null || true)"

    if [[ "$STATUS" == "healthy" ]] &&
       curl --fail --silent "$HEALTH_URL" >/dev/null; then
        HEALTHY=true
        break
    fi

    sleep 3
done

# Deployment result
if [[ "$HEALTHY" == true ]]; then
    echo "======================================"
    echo "DEPLOYMENT SUCCESSFUL"
    echo "Image: $NEW_IMAGE"
    echo "Digest: $NEW_DIGEST"
    echo "Health: healthy"
    echo "======================================"
    exit 0
fi

# Automatic rollback after health-check failure
if rollback; then
    exit 1
else
    exit 2
fi

