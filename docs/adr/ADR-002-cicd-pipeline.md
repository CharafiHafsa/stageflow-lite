# ADR-002: CI/CD Pipeline and Automated Security Checks

**Status:** Accepted
**Date:** 2026-12-02
**Decision Owners:** StageFlow Lite Development Team

## 1. Context

StageFlow Lite requires a reliable process for validating application changes before they are integrated into the main development branches.

Manual validation alone is insufficient to consistently detect code quality issues, application security vulnerabilities, exposed secrets, vulnerable dependencies, and container misconfigurations.

The project therefore requires an automated CI/CD pipeline that integrates application validation and security checks into the development workflow.

The pipeline must also ensure that container images are published only after the required validation and security jobs have completed successfully.

## 2. Decision

We decided to implement an automated CI/CD pipeline using **GitHub Actions**.

The pipeline combines application validation, automated security analysis, container image scanning, and conditional image publication.

The implementation is organized into the following jobs:

- **ci:** Installs dependencies, runs ESLint, performs TypeScript type checking, builds the Next.js application, and builds the Docker image.
- **semgrep:** Performs static application security analysis using Semgrep.
- **gitleaks:** Detects exposed secrets and credentials in the repository.
- **gitleaks-history:** Performs a full-history secret scan for pull requests targeting the protected development branches.
- **trivy:** Scans the filesystem, dependencies, and Dockerfile for vulnerabilities and security misconfigurations.
- **publish:** Builds, scans, and publishes the production container image to GitHub Container Registry.

The workflow is triggered by selected branch pushes, pull requests targeting `develop` or `main`, and manual execution through `workflow_dispatch`.

## 3. Pipeline Architecture

### 3.1 Application validation

The `ci` job performs the following operations:

1. Checks out the repository.
2. Sets up pnpm and Node.js 22.
3. Installs dependencies using `pnpm install --frozen-lockfile`.
4. Runs ESLint.
5. Performs TypeScript type checking using `tsc --noEmit`.
6. Builds the Next.js application.
7. Builds the Docker image.

These checks help detect code quality issues, type errors, build failures, and container build problems.

### 3.2 Static Application Security Testing

The `semgrep` job uses Semgrep to analyze the application source code.

The workflow runs:

`semgrep scan --config auto --error`

This allows the pipeline to identify potential security issues and fail the job when findings meet the configured error criteria.

### 3.3 Secret Detection

Gitleaks is integrated to detect accidentally committed secrets, credentials, and sensitive information.

Two scanning approaches are implemented:

- **Gitleaks:** Scans repository content using the configured GitHub Actions workflow.
- **Gitleaks History:** Performs a full-history scan for pull requests targeting `develop` and `main`.

This provides additional coverage for secrets that may have been introduced in earlier commits.

### 3.4 Dependency and Configuration Scanning

Trivy performs filesystem and configuration security scanning.

The configured checks include:

- Dependency vulnerability detection.
- Development dependency scanning.
- Dockerfile misconfiguration scanning.
- HIGH and CRITICAL severity filtering.

The pipeline is configured to fail when findings meet the specified severity and exit-code conditions.

### 3.5 Container Image Scanning

Before publication, the production container image is scanned using Trivy.

The publication job is responsible for building the production image and checking it before pushing it to the registry.

### 3.6 Conditional Image Publication

The `publish` job depends on the successful completion of the following jobs:

- `ci`
- `semgrep`
- `gitleaks`
- `trivy`

Publication is restricted to pushes targeting the supported `develop` and `main` branches.

The workflow publishes images to GitHub Container Registry using two tags:

- A commit-specific tag: `sha-<commit-sha>`
- A branch-specific tag corresponding to the source branch.

This provides traceability between a published image and its source commit.

## 4. Security and Reliability Considerations

The following practices were adopted:

- Automated code quality and type checking before publication.
- Static application security analysis through Semgrep.
- Secret detection through Gitleaks.
- Full Git history secret scanning for relevant pull requests.
- Dependency and Dockerfile security scanning through Trivy.
- Production image scanning before publication.
- Conditional image publication after required validation jobs succeed.
- Frozen dependency installation to maintain consistency with the committed lockfile.
- Commit-specific image tagging to improve traceability.

The pipeline does not currently include dedicated automated unit or integration test jobs.

Some scanning components still use version tags rather than immutable image digests. Further supply-chain hardening, dependency update automation, and stricter action pinning remain potential improvements.

## 5. Consequences

### Positive consequences

- Automated validation reduces reliance on manual checks.
- Security checks are integrated into the development workflow.
- Vulnerabilities and exposed secrets can be detected earlier.
- Container images are published only after the required jobs succeed.
- Commit-specific image tags improve traceability.
- The workflow provides a repeatable foundation for future DevSecOps improvements.

### Trade-offs and limitations

- Pipeline execution increases CI resource consumption and execution time.
- Security scanning may generate findings that require manual investigation.
- Tool configurations and vulnerability databases must be maintained.
- The absence of dedicated unit and integration test jobs limits automated functional validation.
- Some workflow dependencies are not yet pinned by immutable digest.
- Full-history secret scanning is implemented as a separate pull-request job and is not currently included in the publication job's dependency list.

## 6. Validation

The pipeline implementation was validated through successful workflow executions.

The following checks were confirmed:

1. Dependency installation completed successfully using the frozen lockfile.
2. ESLint completed successfully.
3. TypeScript type checking completed successfully.
4. The Next.js production build completed successfully.
5. The Docker image build completed successfully.
6. Semgrep completed successfully.
7. Gitleaks scanning completed successfully.
8. Trivy filesystem and configuration scanning completed successfully.
9. The production image passed its configured vulnerability scan.
10. The publication job successfully pushed the container image to GitHub Container Registry after its required dependencies succeeded.

**Validation result:** Successful for the implemented CI/CD workflow and security checks.

## 7. References

- GitHub Actions documentation: https://docs.github.com/en/actions
- Semgrep documentation: https://semgrep.dev/docs/
- Gitleaks documentation: https://github.com/gitleaks/gitleaks
- Trivy documentation: https://trivy.dev/
- pnpm documentation: https://pnpm.io/
- GitHub Container Registry: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
- Workflow implementation: `../../.github/workflows/ci.yml`
- Containerization decision: `ADR-001-containerization.md`