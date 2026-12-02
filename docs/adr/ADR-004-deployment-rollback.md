# ADR-004: Deployment and Rollback Strategy

**Status:** Accepted
**Date:** 2026-12-02
**Decision Owners:** StageFlow Lite Development Team

## 1. Context

StageFlow Lite requires a deployment process that is reproducible, traceable, and capable of recovering from deployment failures.

Manually replacing containers and configuring application versions introduces operational risks, including deploying an incorrect image, interrupting application availability, and making recovery difficult.

The project therefore requires a deployment strategy that uses previously built container images, verifies application health after deployment, and provides a rollback mechanism when deployment does not complete successfully.

The deployment approach should also preserve database data independently of application container replacement.

## 2. Decision

We decided to implement a Docker Compose-based deployment process supported by a Bash deployment script.

The deployment process uses:

- Docker Compose to manage the application and MongoDB services.
- GitHub Container Registry to retrieve published application images.
- Commit-specific image tags to identify deployment versions.
- Docker health checks and the application health endpoint to verify deployment status.
- A deployment script to automate image retrieval, application replacement, health verification, and rollback.

The deployment strategy is designed for local production-style rehearsal and can serve as a foundation for a future server deployment.

## 3. Deployment Architecture

### 3.1 Production Docker Compose configuration

The production configuration is defined in:

`compose.production.yaml`

It describes two services:

**Application service**

- Runs the production application image retrieved from GHCR.
- Uses the image reference supplied through the `APP_IMAGE` environment variable.
- Exposes the application through `127.0.0.1:3001`.
- Includes a health check to monitor application availability.
- Uses the MongoDB service through the internal Compose network.

**MongoDB service**

- Uses MongoDB 8.0.
- Stores database files in a named Docker volume.
- Is accessible internally through the Compose network.
- Includes a database health check.
- Does not expose its database port directly to the host.

The Compose project uses a stable project name:

`stageflow-production`

The database uses a persistent named volume:

`production_mongodb_data`

This allows database data to survive application container replacement and ordinary container recreation.

### 3.2 Deployment image selection

Deployments use commit-specific image tags:

`ghcr.io/charafihafsa/stageflow-lite:sha-<commit-sha>`

This ensures that the deployment process targets a specific application revision rather than a mutable branch tag.

The requested commit SHA is supplied to the deployment script as an argument.

## 4. Automated Deployment Process

The deployment process is implemented in:

`scripts/deployment/deploy.sh`

The script accepts a single argument representing the full 40-character Git commit SHA.

Example:

```bash
./scripts/deployment/deploy.sh <commit-sha>
```

The deployment process performs the following operations:

1. Validates that the supplied commit SHA has the expected format.
2. Identifies the currently deployed application image.
3. Retrieves the requested commit-specific image from GHCR.
4. Updates the application service using Docker Compose.
5. Waits for the application container to become healthy.
6. Verifies application availability through the health endpoint.
7. Reports successful deployment when all checks pass.

The deployment process updates the application service without unnecessarily recreating the MongoDB service.

## 5. Rollback Strategy

A rollback mechanism is implemented to recover from deployment failures.

Before replacing the current application image, the script records the previously deployed image reference and its digest.

If the new deployment fails during application startup or the configured health verification process, the script attempts to restore the previous image.

The rollback procedure includes:

1. Identifying the previously deployed image.
2. Restoring the previous immutable image reference.
3. Recreating the application service using the previous image.
4. Verifying that the previous application becomes healthy.

Using the previous image digest helps ensure that rollback restores the exact previously deployed image content rather than relying on a mutable tag.

### Deployment idempotency

The deployment script also checks whether the requested image is already running.

If the requested version is already deployed, the script avoids unnecessary application replacement.

This makes repeated deployment requests safer and reduces unnecessary container recreation.

## 6. Security and Reliability Considerations

The following practices are adopted:

- Deployment uses commit-specific image references.
- The production application image is retrieved from GHCR instead of being rebuilt on the deployment machine.
- The application is exposed on the loopback interface at `127.0.0.1:3001`.
- MongoDB is not directly exposed through a published host port.
- Database persistence is managed through a named Docker volume.
- Application health is verified after deployment.
- The deployment script validates the supplied commit SHA.
- Rollback uses the previously recorded image digest.
- The deployment script uses strict Bash execution settings to improve error handling.

The current implementation remains a local production-style deployment rehearsal. Before deployment to an Internet-facing server, additional measures are required, including production database authentication, secure secrets management, backups, server firewall configuration, TLS termination, and operational monitoring.

## 7. Validation

The deployment and rollback implementation was validated through the following scenarios:

| Validation scenario | Result |
|---|---|
| Deployment using a commit-specific GHCR image | Successful |
| Application health verification | Successful |
| Deployment idempotency | Successful |
| Manual rollback to a previous image | Successful |
| Automatic rollback after an injected Docker Compose startup failure | Successful |
| MongoDB container preservation during application deployment | Successful |
| Database persistence after container recreation | Successful |
| Automatic rollback following an application health-check failure | Not independently tested |

Database persistence was additionally verified by inserting a test record, recreating the containers without deleting the named volume, and confirming that the record remained available.

The application health endpoint returned HTTP 200 with a healthy application and database status during the successful deployment rehearsal.

**Validation result:** Successful for the tested local deployment, idempotency, persistence, and rollback scenarios. Automatic rollback following an application health-check failure remains an unverified scenario.

## 8. Consequences

### Positive consequences

- Repeatable deployment using a predefined procedure.
- Improved traceability through commit-specific image references.
- Reduced need to rebuild images on the deployment machine.
- Automated application health verification.
- Recovery capability through rollback to a previous image.
- Reduced unnecessary service recreation through deployment idempotency.
- Database persistence independent of application container replacement.
- A foundation for future deployment to a dedicated server.

### Trade-offs and limitations

- Deployment requires Docker, Docker Compose, Bash, and registry access.
- Private GHCR images require authentication before retrieval.
- The deployment process currently targets a local production-style environment.
- Rollback depends on the previous image remaining available in the registry.
- Production infrastructure security and operational monitoring require additional implementation.

## 9. References

- Docker Compose documentation: https://docs.docker.com/compose/
- Docker health checks: https://docs.docker.com/reference/dockerfile/#healthcheck
- GitHub Container Registry: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
- Deployment implementation: `../../scripts/deployment/deploy.sh`
- Production Compose configuration: `../../compose.production.yaml`
- Local deployment documentation: `../deployment/LOCAL_DEPLOYMENT.md`
- ADR-001: Containerization with Docker and Docker Compose
- ADR-002: CI/CD Pipeline and Automated Security Checks
- ADR-003: Container Image Registry and Versioning Strategy