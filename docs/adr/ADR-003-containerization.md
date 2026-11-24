# ADR-003: Containerization with Docker and Docker Compose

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

The following security measures were adopted:

- The production application runs as a non-root user.
- Environment-specific configuration is injected at runtime.
- The local `.env.local` file is excluded from the Docker build context.
- MongoDB is not published directly to the host network.
- Application and database services communicate through a dedicated internal network.
- Dependencies are installed using the committed pnpm lockfile and frozen-lockfile mode.

Further hardening, image vulnerability scanning, secret detection, and automated security checks will be addressed in subsequent DevSecOps phases.

## 6. Consequences

### Positive consequences

- Consistent application environments.
- Reproducible application builds.
- Simplified local deployment using Docker Compose.
- Isolation between application and database services.
- Persistent database storage independent of container lifecycle.
- Reduced need to install and configure MongoDB directly on every development machine.
- A foundation for automated CI/CD workflows.

### Trade-offs and limitations

- Docker introduces additional configuration and operational complexity.
- Initial image builds require downloading dependencies and base images.
- Containerized services consume system resources.
- The current configuration is intended for development and demonstration, not yet a fully hardened production deployment.
- Database authentication, backups, resource limits, and production secrets management require further consideration.

## 7. Validation

The containerization implementation was validated through the following tests:

1. Successfully built the production Docker image.
2. Started the application and MongoDB services using Docker Compose.
3. Confirmed that both containers reached a healthy state.
4. Accessed the application through `http://localhost:3000`.
5. Verified the `/api/health` endpoint returned a healthy status and confirmed database connectivity.
6. Created a test intern through `POST /api/interns`.
7. Retrieved the record through `GET /api/interns`.
8. Removed and recreated the containers using `docker compose down` and `docker compose up -d`.
9. Retrieved the same record again, confirming that MongoDB data persisted through container recreation.

**Validation result:** Successful.

## 8. References

- Docker documentation: https://docs.docker.com/
- Docker Compose documentation: https://docs.docker.com/compose/
- Next.js standalone output: https://nextjs.org/docs/app/api-reference/config/next-config-js/output
- MongoDB Docker documentation: https://www.mongodb.com/docs/manual/tutorial/install-mongodb-community-with-docker/
