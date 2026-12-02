# StageFlow Lite

**A DevOps & DevSecOps portfolio project demonstrating automated CI/CD, security integration, containerization, and controlled application deployment.**

StageFlow Lite is a lightweight internship-management application used as a practical workload to implement and demonstrate modern DevOps and DevSecOps practices.

The project focuses on building a reproducible delivery workflow, integrating automated security checks into CI/CD, publishing container images to GitHub Container Registry (GHCR), and rehearsing controlled deployments with rollback capabilities.

## Project Overview

StageFlow Lite follows a modular monolithic architecture built with Next.js, TypeScript, and MongoDB.

Its primary purpose is to provide a realistic application environment for implementing and validating infrastructure automation, container security, continuous integration, image publishing, and deployment operations.

### Application Capabilities

- **Dashboard:** Displays internship-management statistics and recent activity.
- **Intern Management:** Provides a searchable directory of interns.
- **Internship Management:** Displays internship information.
- **Task Management:** Organizes tasks by their current status.
- **REST API:** Exposes backend endpoints for managing interns, internships, and tasks.
- **Health Monitoring:** Provides an endpoint to verify application availability and database connectivity.

The current dashboard is primarily read-oriented. Data-management operations are exposed through the backend API.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Next.js Route Handlers, Node.js |
| Database | MongoDB, Mongoose |
| Validation | Zod |
| Package Management | pnpm |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| SAST | Semgrep |
| Secret Detection | Gitleaks |
| Dependency & Configuration Scanning | Trivy |
| Container Image Scanning | Trivy |
| Container Registry | GitHub Container Registry (GHCR) |
| Deployment | Docker Compose, Bash |

## Architecture

StageFlow Lite follows a modular monolithic architecture.

The application is organized into feature-oriented modules, separating business logic, data access, validation, and API responsibilities.

### Project Structure

```text
stageflow-lite/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── adr/
│   │   ├── ADR-001-containerization.md
│   │   ├── ADR-002-cicd-pipeline.md
│   │   ├── ADR-003-container-registry.md
│   │   └── ADR-004-deployment-rollback.md
│   ├── deployment/
│   │   └── LOCAL_DEPLOYMENT.md
│   └── API.md
├── scripts/
│   └── deployment/
│       └── deploy.sh
├── src/
│   ├── app/
│   │   └── api/
│   ├── features/
│   │   ├── interns/
│   │   ├── internships/
│   │   └── tasks/
│   └── lib/
├── .env.example
├── Dockerfile
├── compose.yaml
├── compose.production.yaml
├── package.json
├── pnpm-lock.yaml
└── README.md
```

### Application Architecture

- The frontend communicates with backend functionality through HTTP API endpoints.
- Next.js Route Handlers expose the REST API.
- Feature modules encapsulate their respective business logic and data-access responsibilities.
- Mongoose manages communication with MongoDB.
- Zod validates incoming request data.

## DevOps & DevSecOps Implementation

The project integrates security and automation into the application delivery lifecycle.

### 1. Containerization

The application and database are containerized using Docker and Docker Compose.

Implemented practices include:

- Multi-stage Docker build.
- Next.js standalone production output.
- Non-root application execution.
- Separate application and database containers.
- Dedicated Docker networking.
- MongoDB health checks.
- Persistent named volumes.
- Environment-based configuration.
- Reproducible dependency installation using the pnpm lockfile.

### 2. Continuous Integration

GitHub Actions automates the validation of application changes.

The CI workflow includes:

- Dependency installation using frozen-lockfile mode.
- ESLint code analysis.
- TypeScript type checking.
- Next.js production build.
- Docker image build.

### 3. Automated Security Checks

Security tools are integrated into the CI/CD workflow.

| Tool | Purpose |
|---|---|
| Semgrep | Static Application Security Testing (SAST) |
| Gitleaks | Detection of exposed secrets and credentials |
| Trivy | Filesystem, dependency vulnerability, and Dockerfile misconfiguration scanning |
| Trivy Image Scan | Container image vulnerability scanning |

Gitleaks also performs a separate full-history scan for pull requests targeting `develop` and `main`.

The required security jobs act as pipeline gates before container image publication.

### 4. Container Image Publishing

Production container images are published to GitHub Container Registry.

The publishing workflow:

- Builds the production image.
- Scans the image before publication.
- Authenticates to GHCR using GitHub Actions credentials.
- Publishes commit-specific image tags.
- Publishes branch-specific tags for supported branches.

Images use two tagging strategies:

- **Commit-specific:** `sha-<commit-sha>`
- **Branch-specific:** `develop` or `main`

Commit-specific tags provide traceability and allow deployment of a particular application revision.

The GHCR package is currently private and requires authentication to retrieve images.

### 5. Deployment and Rollback

A Bash deployment script automates controlled application updates using Docker Compose.

The deployment process:

1. Validates the requested Git commit SHA.
2. Identifies the currently deployed image and its registry digest.
3. Pulls the requested application image.
4. Updates the application service without recreating MongoDB.
5. Waits for application health verification.
6. Restores the previous image if deployment fails.

Additional capabilities include:

- Idempotent deployment when the requested version is already running.
- Rollback using the previous immutable image digest.
- Application health verification.
- Preservation of the MongoDB container and persistent storage.

Deployment is manually initiated using the deployment script; it is not automatically triggered by the CI/CD workflow.

**Environment limitation:** Deployment validation has been performed locally using Ubuntu 24.04 on WSL2 with Docker Desktop. This is a local production-style deployment rehearsal, not an Internet-facing production environment.

## CI/CD Workflow

The GitHub Actions workflow is defined in:

`.github/workflows/ci.yml`

The workflow integrates application validation, security analysis, container image building, and conditional image publication.

### Workflow overview

```text
                    Code Changes
                         |
                         v
                  GitHub Actions
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
    Application       Semgrep        Gitleaks
    Validation        Analysis       Detection
          |
          |              |
          |              |
          +--------------+
                         |
                         v
                       Trivy
                 Filesystem Scanning
                         |
                         v
              Required Jobs Successful
                         |
                         v
                Supported Branch Push
                         |
                         v
                  Publish Job
                         |
                         v
                 Docker Image Build
                         |
                         v
                  Trivy Image Scan
                         |
                         v
                  GHCR Publication
                         |
                         v
              Commit-specific Image
                         |
                         v
              Manual Deployment Process
                         |
                         v
                 Health Verification
                         |
                  +------+------+
                  |             |
                  v             v
                Success       Failure
                                |
                                v
                             Rollback
```

The full-history Gitleaks scan is a separate pull-request security check. It is not a dependency of the image publication job.

Image publication is restricted to supported branch pushes after the required CI and security jobs succeed.

## Deployment Validation

The local deployment workflow has been tested through practical deployment and recovery scenarios.

| Validation | Result |
|---|---|
| Deployment of a commit-specific GHCR image | Passed |
| Repeated deployment of the same image | Passed |
| Application health verification | Passed |
| Manual rollback | Passed |
| Automatic rollback after an injected Docker Compose startup failure | Passed |
| MongoDB container preservation during application updates | Passed |
| MongoDB named-volume persistence after container recreation | Passed |

The automatic rollback test covers a Docker Compose startup failure. Automatic rollback following an application health-check failure has not yet been independently validated.

Detailed procedures and results are documented in [Local Production Deployment](docs/deployment/LOCAL_DEPLOYMENT.md).

## Getting Started

### Prerequisites

- Node.js 22.
- pnpm 12.18.0.
- MongoDB 8.0 or a compatible MongoDB instance.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/CharafiHafsa/stageflow-lite.git
cd stageflow-lite
```

### 2. Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### 3. Configure Environment Variables

Create a local environment file from the example.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

**Linux / macOS:**

```bash
cp .env.example .env.local
```

Configure the MongoDB connection string in `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/stageflow_lite
```

Make sure MongoDB is running and accessible through the configured URI.

### 4. Start the Development Server

```bash
pnpm dev
```

Open:

`http://localhost:3000`

### 5. Verify Application Health

Open:

`http://localhost:3000/api/health`

The health endpoint reports application status and database connectivity.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Starts the development server |
| `pnpm build` | Builds the application for production |
| `pnpm start` | Starts the production server |
| `pnpm lint` | Runs ESLint |

## Project Documentation

Additional technical documentation is available in the `docs/` directory.

- [API Contract](docs/API.md)
- [ADR-001: Containerization](docs/adr/ADR-001-containerization.md)
- [ADR-002: CI/CD Pipeline](docs/adr/ADR-002-cicd-pipeline.md)
- [ADR-003: Container Registry](docs/adr/ADR-003-container-registry.md)
- [ADR-004: Deployment and Rollback](docs/adr/ADR-004-deployment-rollback.md)
- [Local Production Deployment](docs/deployment/LOCAL_DEPLOYMENT.md)

## Roadmap

Potential future improvements include:

- Expanding automated unit and integration testing.
- Pinning all third-party CI/CD tools and container images to immutable versions or digests.
- Infrastructure as Code with Terraform.
- Configuration management with Ansible.
- Container orchestration with Kubernetes.
- Monitoring and observability with Prometheus and Grafana.
- Additional production hardening, database authentication, backups, and secrets-management practices.

## Project Status

**In Development**

StageFlow Lite is an educational and portfolio project focused on practical DevOps and DevSecOps engineering.

The implementation and documentation evolve as new infrastructure, security, automation, and deployment practices are explored and validated.

## Author

**Hafsa Charafi**

Cybersecurity & Digital Trust Engineering Student

GitHub: [CharafiHafsa](https://github.com/CharafiHafsa)
