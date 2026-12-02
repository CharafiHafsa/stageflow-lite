# Local Production Deployment

## Overview

StageFlow Lite uses Docker Compose to rehearse a production-style deployment locally.

The application image is pulled from GitHub Container Registry (GHCR). MongoDB runs in a separate container with persistent named storage.

This deployment process is initiated manually using a deployment script. The GitHub Actions workflow builds, scans, and publishes container images but does not automatically deploy them.

## Architecture

- Application: GHCR image selected using a Git commit SHA.
- Database: MongoDB 8.0.
- Orchestration: Docker Compose.
- Deployment environment: Ubuntu 24.04 on WSL2 with Docker Desktop.
- Application port: `127.0.0.1:3001`.
- Persistent storage: `production_mongodb_data`.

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

Run the command from the repository root:

```bash
./scripts/deployment/deploy.sh <40-character-commit-sha>
```

The script:

1. Validates the requested commit SHA.
2. Identifies the currently deployed image and digest.
3. Pulls the requested GHCR image.
4. Updates only the application service.
5. Waits for application health.
6. Restores the previous image using its recorded registry digest if deployment fails.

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

## Validation Record

The local production deployment workflow was tested on Ubuntu 24.04 (WSL2) using Docker Desktop.

| Test | Result |
|---|---|
| Deployment of a commit-specific GHCR image | Passed |
| Repeated deployment of the same image (idempotency) | Passed |
| Application health verification | Passed |
| Manual rollback to a previous image | Passed |
| Automatic rollback after an injected Docker Compose startup failure | Passed |
| MongoDB container preservation during application updates | Passed |
| MongoDB named-volume persistence after container recreation | Passed |

### Automatic rollback test

A controlled failure was injected into the first Docker Compose `up` command using a temporary Docker CLI wrapper.

The deployment script detected the failure and automatically restored the previously deployed image using its immutable registry digest.

The rollback completed successfully, and the previous application returned to a healthy state.

Final verification confirmed:

- Application container: healthy.
- Health endpoint: HTTP 200.
- Database connection: successful.
- MongoDB container: healthy and unchanged.

**Test limitation:** Automatic rollback following an application health-check failure has not been independently tested. The validation above covers the Docker Compose startup-failure scenario.

## Persistence

MongoDB data is stored in the named volume `production_mongodb_data`.

Do not use `docker compose down -v` during ordinary deployment or maintenance because it deletes named volumes.

## Security Considerations

- The application is selected using a commit-specific image tag.
- The deployment script records the previous image digest and uses it for rollback.
- MongoDB's port is not published to the host.
- The application is bound to localhost for this local rehearsal.
- GHCR credentials must never be committed to the repository.
- MongoDB authentication and production secrets must be configured before deploying to a real VPS.
- This environment is a local rehearsal, not an Internet-facing production deployment.