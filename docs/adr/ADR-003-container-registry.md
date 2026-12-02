# ADR-003: Container Image Registry and Versioning Strategy

**Status:** Accepted
**Date:** 2026-12-02
**Decision Owners:** StageFlow Lite Development Team

## 1. Context

StageFlow Lite requires a centralized container image registry to store and distribute application images produced by the CI/CD pipeline.

Building the application image directly on every deployment environment would introduce unnecessary build dependencies, increase deployment time, and make it more difficult to ensure consistency between tested and deployed versions.

The project therefore requires a registry that integrates with GitHub Actions and supports reliable image retrieval during deployment.

A versioning strategy is also necessary to identify exactly which source-code revision produced a given container image.

## 2. Decision

We decided to use **GitHub Container Registry (GHCR)** as the container image registry.

The production application image is published under:

`ghcr.io/charafihafsa/stageflow-lite`

The CI/CD workflow builds and publishes production images after the required validation and security jobs succeed.

Each published image receives two tags:

- **Commit-specific tag:** `sha-<commit-sha>`
- **Branch-specific tag:** The name of the source branch, such as `develop` or `main`.

The commit-specific tag is the preferred reference for deployment because it identifies a specific source-code revision.

## 3. Image Versioning Strategy

### 3.1 Commit-specific tags

Images are tagged using the full Git commit SHA:

`ghcr.io/charafihafsa/stageflow-lite:sha-<commit-sha>`

This approach provides:

- Traceability between container images and source-code revisions.
- Identification of the exact version deployed.
- Reproducible deployment references.
- A reliable basis for rollback to a previously published version.

The deployment process uses commit-specific tags rather than relying on a mutable branch tag.

### 3.2 Branch-specific tags

The workflow also publishes branch-specific tags, for example:

`ghcr.io/charafihafsa/stageflow-lite:develop`

These tags provide convenient references to the latest published image associated with a supported branch.

However, branch tags are mutable: a subsequent successful publication can update the image they reference.

Consequently, they are useful for identifying the latest branch build but are not the preferred deployment reference.

### 3.3 Image immutability and traceability

The commit-specific tag identifies the source revision, while the registry image digest identifies the exact image content.

For stronger deployment traceability, the deployment process records and uses image digests when identifying previously deployed images and performing rollback operations.

This distinguishes source-level version identification from content-level image identification.

## 4. Registry Authentication and Access Control

GitHub Actions authenticates to GHCR using the automatically provided `GITHUB_TOKEN`.

The workflow uses the required package permissions to publish container images.

The GHCR package is currently private.

Therefore, deployment environments must have appropriate registry authentication before pulling the image.

Registry access is independent of GitHub repository visibility: changing the repository visibility does not automatically make the container package public.

## 5. Security Considerations

The following practices are adopted:

- Images are published only after the required CI/CD and security jobs succeed.
- Commit-specific tags improve traceability.
- Deployment references use specific commit versions rather than relying on mutable branch tags.
- Registry authentication is handled through GitHub Actions permissions and tokens.
- The production image is scanned using Trivy before publication.
- The registry package has access controls independent of repository visibility.

Further improvements may include immutable tag policies, software bill of materials generation, image signing, provenance attestations, and stronger supply-chain verification.

## 6. Consequences

### Positive consequences

- Centralized storage and distribution of application images.
- Native integration with GitHub Actions.
- No need to rebuild the application image on the deployment machine.
- Improved traceability between source commits and published images.
- More reliable deployment and rollback through commit-specific references.
- Separation between source-code repository permissions and container registry permissions.

### Trade-offs and limitations

- Private images require authentication before they can be pulled.
- GHCR availability and access permissions become deployment dependencies.
- Branch-specific tags can change over time and must not be treated as immutable versions.
- Registry storage and image retention require management.
- Image signing and provenance verification are not currently implemented.

## 7. Validation

The registry and versioning implementation were validated through the following checks:

1. Successfully authenticated GitHub Actions to GHCR using `GITHUB_TOKEN`.
2. Published production container images after the required CI/CD jobs succeeded.
3. Verified that images were available using commit-specific and branch-specific tags.
4. Retrieved the expected image reference from GHCR.
5. Inspected the deployed container to confirm that it was running the expected commit-specific image.
6. Verified that the deployment process could use the commit-specific image reference for deployment and rollback.

The package's private visibility was also confirmed during registry access testing. An unauthenticated image pull returned an authorization error, demonstrating the need for registry authentication.

**Validation result:** Successful for image publication, version identification, and deployment integration.

## 8. References

- GitHub Container Registry documentation: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
- GitHub Actions documentation: https://docs.github.com/en/actions
- Docker image documentation: https://docs.docker.com/reference/cli/docker/image/
- CI/CD workflow: `../../.github/workflows/ci.yml`
- Deployment documentation: `../deployment/LOCAL_DEPLOYMENT.md`
- ADR-002: CI/CD Pipeline and Automated Security Checks