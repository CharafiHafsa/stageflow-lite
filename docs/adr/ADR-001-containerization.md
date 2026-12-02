# ADR-001: Containerization with Docker and Docker Compose

**Status:** Accepted
**Date:** 2026-11-24
**Decision Owners:** StageFlow Lite Development Team

## 1. Context

StageFlow Lite initially ran directly on the development machine, with the Next.js application and MongoDB database managed independently.

This approach introduces environment dependencies and makes it more difficult to reproduce the application setup across different development and deployment environments.

To improve portability, consistency, and deployment reproducibility, the project requires a containerization strategy capable of running the application and its database together.

## 2. Decision

We decided to containerize StageFlow Lite using Docker and Docker Compose.

The architecture consists of two main services:

- **app:** Next.js application built using a multi-stage Dockerfile and deployed using Next.js standalone output.
- **mongodb:** MongoDB 8.0 database running in its own container.

Docker Compose manages the services, their dependencies, networking, health checks, and persistent storage.

## 3. Architecture

The deployment architecture follows a modular two-service structure.

### Application container

The application container:

- Uses Node.js 22 Alpine as its base image.
- Installs dependencies using the project's pnpm lockfile.
- Builds the application in a dedicated build stage.
- Uses Next.js standalone output to produce a smaller production runtime.
- Runs under a dedicated non-root user named `nextjs`.
- Exposes port 3000.
- Receives its MongoDB connection URI through an environment variable.

### Database container

The database container:

- Uses the official MongoDB 8.0 image.
- Stores database files in a named Docker volume.
- Is accessible internally through the Docker Compose network.
- Includes a health check to verify database availability.
- Does not expose its database port to the host machine.

### Networking

Both services communicate through a dedicated Docker bridge network named `stageflow-network`.

The application connects to MongoDB using:

`mongodb://mongodb:27017/stageflow_lite`

The hostname `mongodb` refers to the database service inside the Docker Compose network.

### Persistent storage

A named volume called `mongodb_data` is mounted at `/data/db` inside the MongoDB container.

This ensures that database records remain available when containers are stopped, removed, or recreated.

## 4. Health Checks and Service Dependencies

Docker Compose uses health checks to monitor service availability.

MongoDB is considered healthy when its ping command succeeds.

The application exposes an API health endpoint at `/api/health`, which verifies application and database connectivity.

The application service depends on MongoDB being healthy before it starts.

This reduces the risk of starting the application before its database dependency is ready.

## 5. Security Considerations

The containerization implementation incorporates several security measures:

- The production application runs under a dedicated non-root user (`nextjs`).
- Environment-specific configuration is injected at runtime rather than embedded in the application image.
- The local `.env.local` file is excluded from the Docker build context.
- MongoDB is not directly exposed through a published host port.
- Application and database services communicate through a dedicated Docker network.
- Dependencies are installed using the committed pnpm lockfile with frozen-lockfile mode.
- The production image uses a multi-stage build to separate build-time dependencies from the runtime environment.

Container security is also supported by the project's DevSecOps pipeline:

- **Semgrep** performs automated static application security analysis.
- **Gitleaks** scans for exposed secrets and credentials.
- **Trivy** scans dependencies, filesystem configurations, Dockerfile misconfigurations, and the built container image for vulnerabilities and security issues.

These checks are integrated into the GitHub Actions workflow and help identify security issues before container images are published to GitHub Container Registry.

The current implementation still has limitations that must be considered before an Internet-facing production deployment. These include production database authentication, backup and recovery procedures, resource limits, secrets management, and further container and software supply-chain hardening.

## 6. Consequences

### Positive consequences

- Consistent application environments.
- Reproducible application builds.
- Simplified local deployment using Docker Compose.
- Isolation between application and database services.
- Persistent database storage independent of container lifecycle.
- Reduced need to install and configure MongoDB directly on every development machine.
- A foundation for automated CI/CD workflows.
- Integration of container security scanning and automated vulnerability detection.
- Improved portability through container image publication to GitHub Container Registry.

### Trade-offs and limitations

- Docker introduces additional configuration and operational complexity.
- Initial image builds require downloading dependencies and base images.
- Containerized services consume system resources.
- The current deployment configuration is intended for local production-style rehearsal and demonstration, not yet a fully hardened Internet-facing production environment.
- Database authentication, backups, resource limits, and production secrets management require further consideration.
- Automated security scans depend on the quality of their rules, databases, and configurations and do not guarantee the absence of vulnerabilities.

## 7. Validation

The containerization and subsequent deployment implementation were validated through the following checks:

1. Successfully built the production Docker image.
2. Started the application and MongoDB services using Docker Compose.
3. Confirmed that both containers reached a healthy state.
4. Accessed the application through `http://localhost:3000` during the initial containerization validation.
5. Verified that the `/api/health` endpoint returned a healthy status and confirmed database connectivity.
6. Created a test intern through `POST /api/interns`.
7. Retrieved the record through `GET /api/interns`.
8. Removed and recreated the containers using Docker Compose.
9. Retrieved the same record again, confirming that MongoDB data persisted through container recreation.
10. Successfully built and scanned the production container image through the DevSecOps pipeline.
11. Rehearsed deployment using a commit-specific image from GitHub Container Registry.
12. Verified application health, deployment idempotency, and database persistence across container recreation.

**Validation result:** Successful for the implemented containerization and local deployment scenarios. This validation does not establish that the application is ready for an Internet-facing production environment.

## 8. References

- Docker documentation: https://docs.docker.com/
- Docker Compose documentation: https://docs.docker.com/compose/
- Next.js standalone output: https://nextjs.org/docs/app/api-reference/config/next-config-js/output
- MongoDB Docker documentation: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-community-with-docker/
- StageFlow Lite CI/CD workflow: `../../.github/workflows/ci.yml`
- Local deployment documentation: `../deployment/LOCAL_DEPLOYMENT.md`