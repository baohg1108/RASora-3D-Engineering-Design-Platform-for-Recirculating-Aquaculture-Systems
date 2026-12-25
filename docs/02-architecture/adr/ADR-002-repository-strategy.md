# ADR-002 – Repository Strategy

| Information         | Content                        |
| ------------------- | ------------------------------ |
| Project             | RASora                         |
| Date                | 20/12/2026                     |
| Author              | Văn Ngọc Phương                |
| Proposed approver   | Hoàng Gia Bảo – Project Leader |
| Status              | Proposed – Awaiting team approval |

## 1. Context

RASora consists of a Next.js/Three.js web application, a NestJS backend, and a Flutter mobile application. The applications share business workflows, project data, and API contracts. When the backend changes calculation results, equipment data, or version status, the related applications must be updated accordingly.

The two-member team uses Scrum and Jira to manage work. A source-code hosting, change-management, review, and task-to-code traceability approach is needed without adding excessive coordination overhead.

## 2. Decision

Use a **Monorepo**: one private Git repository containing all applications, technical documentation, and deployment configuration. GitHub is proposed for source hosting and pull request management.

### 2.1. Proposed Directory Structure

```text
rasora/
├── apps/
│   ├── web/                 # Next.js, Three.js, Tailwind CSS
│   ├── api/                 # NestJS, calculation engine, rules
│   └── mobile/              # Flutter
├── packages/
│   └── contracts/           # Shared API contracts / data types
├── docs/
│   ├── requirements/        # URD, SRS, Use Cases
│   ├── architecture/
│   │   └── adr/            # Architecture Decision Records
│   ├── api/                 # API specifications
│   ├── data-design/         # Data design
│   ├── testing/             # Test plans and test cases
│   └── deployment/          # Deployment guides
├── infra/                   # Docker and environment configuration
├── .github/
│   └── workflows/           # Checks and CI/CD
├── .gitignore
└── README.md
```

The structure above is an initial proposal and may be adjusted before creating the official repository. Each application has its own build tools and dependencies. Sharing a TypeScript package directly with Dart is not required; mobile uses the published and tested API contract.

### 2.2. Branch Strategy

Use a stable main branch and short-lived work branches (main-based workflow).

| Branch     | Purpose                                      | Example                         |
| ---------- | -------------------------------------------- | ------------------------------- |
| `main`     | Integrated source code that has passed checks and review | `main`               |
| `feature/` | Feature development                         | `feature/RAS-XX-create-project` |
| `fix/`     | Bug fixes                                    | `fix/RAS-XX-layout-validation`  |
| `docs/`    | Documentation updates                        | `docs/RAS-15-adr-group-1`       |
| `chore/`   | Configuration, dependencies, and maintenance  | `chore/RAS-XX-ci-setup`        |

Do not create separate long-lived branches unless parallel releases are needed. Use Git tags for verified demos or releases.

### 2.3. Workflow

1. Pick up the Jira task and set its status to In Progress.
2. Create a branch from the latest `main`; include the task ID in the branch name.
3. Complete the work, test it, and commit related changes.
4. Open a Pull Request (PR) against `main`, documenting its purpose, Jira ID, and test results.
5. The other team member reviews it; address any identified issues.
6. Merge after required CI checks pass and the review is approved.
7. Link the PR or commit in Jira; mark the task Done when acceptance criteria are met.

### 2.4. Commit Convention

Use the following format:

```text
<type>(<scope>): <description> [RAS-XX]
```

| Type     | Purpose                        |
| -------- | ------------------------------ |
| feat     | Add a feature                   |
| fix      | Fix a bug                       |
| docs     | Update documentation            |
| test     | Add or update tests             |
| refactor | Restructure without behavior changes |
| chore    | Maintenance and configuration  |

Example for the current task:

```text
docs(arch): add three architecture decision records [RAS-15]
```

### 2.5. Repository Management Requirements

- Protect `main`: require a PR, review by the other team member, and required CI checks; do not push directly or force-push under the normal workflow.
- Do not commit passwords, API keys, tokens, OAuth secrets, real customer data, `.env` files, or build/cache files. Store sample configuration files without secrets.
- Commit lockfiles and the dependency configuration needed to make builds reproducible.
- Every API change must update the specification and affected consumers; data changes must include appropriate migrations and handling instructions where needed.
- For large 3D models, define size limits and a storage strategy; include only assets that are permitted for use in the source repository.
- Do not confuse Git commit/tag history with RASora business DesignVersions. The backend manages DesignVersions in project data according to SRS rules.

## 3. Rationale

| Approach           | Advantages                                                                                                             | Limitations                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Monorepo (proposed) | One place to manage code, documentation, and API contracts; changes across applications can be reviewed in one PR. | Larger repository; directories, dependencies, and CI need separation.               |
| Multi-repo         | Separate repositories for web, backend, and mobile; convenient when teams develop and release independently.          | More effort to synchronize versions and API changes; multiple PRs and pipelines must be tracked. |

The monorepo suits a two-member team working over 14 weeks because it reduces coordination costs and provides traceability from requirements through to source code. Short-lived work branches avoid unnecessary long-term integration branches.

## 4. Consequences

### 4.1. Benefits

- Easier to track progress and related changes using Jira task IDs.
- Reduces the risk of web/mobile applications using outdated API contracts after backend changes.
- Team members can review documentation and source code in one place.
- Checks and deployment configuration can be centralized.

### 4.2. Limitations and Mitigations

| Limitation / risk                                           | Mitigation                                                                                     |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| CI may take too long if all applications are run.           | Filter by changed paths; changes to shared contracts must run checks for affected applications. |
| Two members may edit the same file and create merge conflicts. | Assign tasks clearly, keep PRs small, and update from main regularly.                       |
| A monorepo does not require all applications to release together. | Package applications independently and document compatible API versions.                 |
| An unavailable reviewer may delay a merge.                   | Agree on review turnaround times; document emergency exceptions and follow up with checks.     |

## 5. Decision Validation Conditions

- [ ] Agree on a monorepo and the GitHub platform.
- [ ] Create a private repository and grant access to both team members.
- [ ] Create the directory structure, README, .gitignore, and sample configuration.
- [ ] Agree on branch, commit, and Jira-linked PR conventions.
- [ ] Verify the main protection, review, and CI process.
- [ ] Hoàng Gia Bảo approves the ADR and changes its status to Accepted.
