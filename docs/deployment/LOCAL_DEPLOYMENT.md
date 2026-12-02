
# Local Production Deployment

## Overview

StageFlow Lite uses Docker Compose to rehearse production deployment locally.

The application image is pulled from GitHub Container Registry (GHCR).
MongoDB runs in a separate container with persistent named storage.

## Architecture

- Application: GHCR image, pinned by Git commit SHA.
- Database: MongoDB 8.0.
- Orchestration: Docker Compose.
- Deployment environment: Ubuntu 24.04 on WSL2 with Docker Desktop.
- Application port: 127.0.0.1:3001.
- Persistent storage: production_mongodb_data.

## Prerequisites

- Docker Engine / Docker Desktop.
- Docker Compose v2.
- Access to the private GHCR package.
- Bash and curl.

Authenticate to GHCR if necessary:

```bash
docker login ghcr.io
```

## Deployment

Run from the repository:

```bash
./scripts/deployment/deploy.sh <40-character-commit-sha>
```

The script:

1. Validates the requested commit SHA.
2. Identifies the currently deployed image and digest.
3. Pulls the requested GHCR image.
4. Updates only the application service.
5. Waits for application health.
6. Restores the previous image digest if deployment fails.

## Verification

Check container health:

```bash
docker compose -f compose.production.yaml \
  -p stageflow-production ps
```

Check application health:

```bash
curl -i http://127.0.0.1:3001/api/health
```

Check logs:

```bash
docker compose -f compose.production.yaml \
  -p stageflow-production logs --tail=100 app
```

## Persistence

MongoDB data is stored in the named volume
`production_mongodb_data`.

Do not use `docker compose down -v` during ordinary deployment
or maintenance because it deletes named volumes.

## Security considerations

- The application image is pinned to a commit-specific tag.
- MongoDB is not exposed on the host network.
- The application is bound to localhost for this local rehearsal.
- GHCR credentials must never be committed to the repository.
- MongoDB authentication and production secrets must be configured
  before deploying to a real VPS.
- This environment is a local rehearsal, not an Internet-facing
  production deployment.
