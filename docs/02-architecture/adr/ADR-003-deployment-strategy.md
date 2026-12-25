# ADR-003 – Deployment Strategy

| Information         | Content                        |
| ------------------- | ------------------------------ |
| Project             | RASora                         |
| Date                | 20/12/2026                     |
| Author              | Văn Ngọc Phương                |
| Proposed approver   | Hoàng Gia Bảo – Project Leader |
| Status              | Proposed – Awaiting team approval |

## 1. Context

RASora must deploy a Next.js web application, NestJS API, PostgreSQL, MongoDB, and Flutter application to test the design workflow, view 3D alternatives, manage versions, and approve proposals. Environments should minimize configuration differences, protect data, support testing, and enable recovery from release failures.

The two-member team has a 14-week Capstone schedule. The deployment solution must be easy to set up, affordable, and stable enough for staging and demonstrations. The Proposal does not specify a hosting provider, so this decision focuses on the deployment model rather than committing to a commercial service.

## 2. Decision

Package the web application and backend with Docker, orchestrate services with Docker Compose, use GitHub Actions for CI/CD, and deploy the demo to a suitable Linux/VPS server. Build and distribute the mobile application separately, connecting it to the same environment-specific backend.

### 2.1. Environment Separation

| Environment            | Purpose                                           | Deployment approach                                                                          |
| ---------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Development (DEV)      | Development and internal testing                  | Team members' machines; Docker Compose starts dependent services; web/API run locally or in containers. |
| Staging (STG)          | Integration testing, SRS acceptance, and sample project runs | Test server; separate connection details, databases, and sample data.             |
| Production/Demo (PROD) | Stable demo and Capstone handoff                  | Linux/VPS server; a version that passed staging, HTTPS endpoints, and independent data.       |

In this ADR, Production means the Capstone demo/handoff environment, not a commitment to a system for monitoring or controlling a real farm. DEV, STG, and PROD must have separate configuration, credentials, and data. If budget constraints require STG/PROD to share a server, separate containers/networks, databases/volumes, secrets, and domains, while accepting the shared-server failure risk.

### 2.2. Deployment Model

```mermaid
flowchart TD
    U[Web browser] -->|HTTPS| P[Reverse proxy]
    M[Flutter mobile] -->|HTTPS API| P
    P --> W[Next.js web]
    P --> A[NestJS API]
    W -->|REST API| A
    A --> DB[(PostgreSQL)]
    A --> MD[(MongoDB)]
    A -->|HTTPS| AI[AI service]
    A --> F[(File storage / proposal)]
    DB --> B[Backup]
    MD --> B
    F --> B
```

| Component                  | Deployment approach                                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web                        | Next.js container; exposed through a reverse proxy and HTTPS.                                                                                         |
| API                        | NestJS container; backend controls authentication, authorization, and business logic.                                                                 |
| PostgreSQL                 | Database service on an internal network; persistent storage volume and backups.                                                                       |
| MongoDB                    | Database service on an internal network; separate volume and backups.                                                                                 |
| Files, models, and proposal PDFs | Persist through a suitable volume or object storage; restrict access to documents.                                                              |
| Reverse proxy              | HTTPS entry point that forwards requests to the web application and API; Nginx or an equivalent is proposed.                                           |
| Mobile                     | Build Flutter with environment-specific endpoints; prioritize an Android APK for demos if the team agrees on Android scope, and consider iOS per SRS conditions. |
| AI                         | Backend calls the external service; keep API keys on the server only. Handle service failures explicitly.                                             |

The VPS provider, domain, CPU/RAM configuration, storage quota, and exact costs have not yet been selected. Confirm these based on load tests, demo data, budget, and NFRs.

### 2.3. CI/CD Workflow

| Stage                     | Activity                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Pull Request              | Run lint, type checks, unit tests, RAS formula tests, API tests, and builds affected by the changes.                |
| Merge into main           | Build a version-identified artifact/image; deploy to staging only after all required checks pass.                    |
| Staging                   | Run appropriate migrations, deploy, check health, smoke-test key workflows, and record results.                    |
| Production/demo release   | The Project Leader confirms staging acceptance; back up data, deploy the tested artifact, and verify it again.       |
| Mobile                    | Build an environment-specific APK/test build compatible with the API version; distribute a tested release build.    |

Do not automatically upgrade production with every commit. CI/CD must retain the version, approver, release time, and test results.

### 2.4. Security, Data, and Recoverability

- Use HTTPS for web/API access in staging and production; do not expose databases directly to the Internet. Restrict server and database access.
- Manage passwords, tokens, OAuth credentials, and AI secrets using CI secrets or access-restricted server configuration; do not commit them to the repository.
- Separate credentials by environment; staging data must be simulated or otherwise approved for use.
- Back up PostgreSQL, MongoDB, and required files before releases with migrations; daily backups are proposed for demos, with recovery testing before handoff. Align backup retention and RPO/RTO targets with the NFRs.
- Use health checks, request-identified error logs, resource and service-status monitoring; do not log secrets or sensitive information.
- If a release fails, stop the rollout and assess migration/data status. Revert to the previous artifact if the schema is compatible; otherwise use a tested recovery migration or restore from backup according to procedure, after confirming the risk of data loss.
- After deployment, verify consistency among parameters, calculation results, layouts, BOQs, and PDF proposals for the same DesignVersion.

## 3. Rationale

| Approach                             | Assessment                                                                                                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linux/VPS + Docker Compose (proposed) | Runs multiple services with reproducible configuration; suitable for the demo scope and manageable by a small team. The team is responsible for server maintenance, backups, and security. |
| PaaS / managed database              | May reduce infrastructure administration, but costs, resource limits, storage, and per-service deployment capabilities must be checked. An alternative if suitable. |
| Kubernetes                           | Useful for managing multiple instances and complex scaling; unnecessary for the current Capstone scale and increases learning and operational effort. |

Docker Compose standardizes services in DEV and on the demo server. CI/CD reduces manual work, while staging helps the team detect integration issues before handoff. Separating stable releases from development aligns with the SRS testing and recovery requirements.

## 4. Consequences

### 4.1. Benefits

- Provides consistent development and deployment environments that are easy to set up for new team members.
- Each release can be traced to its commit and corresponding test suite.
- Reduces the risk of deploying untested code to the demo.
- Data stored in persistent volumes/storage is not lost merely because a container is replaced.

### 4.2. Limitations and Mitigations

| Limitation / risk                                                     | Mitigation                                                                                                               |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| A single VPS may be a single point of failure and cannot guarantee high availability. | Keep off-server backups, test recovery, and prepare a local backup demo project.                         |
| Two databases and storage must be managed.                             | Separate volumes, configure backups, and test recovery for all relevant components.                                      |
| A migration may make the previous schema incompatible with rollback.  | Test migrations in staging, back up before release, and define a recovery procedure.                                      |
| OAuth or AI depends on external services.                              | Set timeouts, provide clear error messages, prevent AI failures from disrupting rule checks, and prepare an appropriate demo fallback. |
| Cost and performance depend on infrastructure and data.                | Measure with a sample project, select resources based on actual results and budget, and avoid untested performance claims. |

## 5. Decision Validation Conditions

- [ ] The team agrees on Docker Compose, GitHub Actions CI/CD, and the environment model.
- [ ] Finalize the provider, budget, mobile demo scope, and infrastructure configuration.
- [ ] Test staging deployment; verify web/API access over HTTPS and mobile connectivity to the correct environment.
- [ ] Verify persistent data storage, backup/restore, migration handling, and rollback.
- [ ] Test the workflow: create project → calculate → select equipment → layout → BOQ → review → export proposal.
- [ ] Finalize NFR targets, logging, backup retention, and recovery objectives.
- [ ] Hoàng Gia Bảo approves the ADR and changes its status to Accepted.
