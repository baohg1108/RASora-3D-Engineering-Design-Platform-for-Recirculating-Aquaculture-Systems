# RASora – Technology Stack Document

| Information         | Content                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Project             | RASora – 3D infrastructure design and layout system for recirculating aquaculture systems |
| Updated             | 20/12/2026                                                                               |
| Author              | Văn Ngọc Phương                                                                          |
| Proposed approver   | Hoàng Gia Bảo – Project Leader                                                           |
| Status              | Proposed – Awaiting version confirmation and approval                                    |

## 1. Purpose and Scope

This document defines the technologies, target versions, and roles of each component in the RASora system. It provides a basis for setting up the development environment, managing dependencies, testing, and deployment.

The scope includes the web application, 2D/3D design workspace, backend, RAS calculation engine, data, mobile application, AI integration, and infrastructure. The core technology choices align with the Capstone Project Proposal and ADR-001; organization and deployment refer to ADR-002 and ADR-003.

**Versioning conventions:**

- **Proposed (baseline):** the target version line for team consideration; it is not necessarily the version currently installed in the repository. The symbol `x` represents updates within the stated version line.
- **Actual:** the exact version confirmed from the configuration, lockfile, or the team's runtime environment.
- **TBD (To Be Determined):** not yet confirmed; must be completed before this document is finalized.
- **N/A:** a local package version does not apply (for example, a managed online service or an architectural approach).

At the time this document was prepared, no repository copy, lockfiles, or team environment details were available for inspection. Actual versions have therefore not been confirmed. Do not upgrade the existing skeleton solely to match the proposed versions in the table.

## 2. Technology Stack by Layer

### 2.1. Presentation Layer – Web Frontend and 3D Design

| Technology        | Proposed version                    | Actual version      | Purpose                                                                     |
| ----------------- | ------------------------------------ | -------------------- | --------------------------------------------------------------------------- |
| Next.js           | 16.x (LTS)                           | TBD                  | Build the web application, project management pages, input forms, and proposal files. |
| React / React DOM | 19.x                                 | TBD                  | Organize components, render the interface, and support user interactions.  |
| TypeScript        | 5.9.x                                | TBD                  | Check data types and contracts between components.                         |
| Tailwind CSS      | 4.x                                  | TBD                  | Create a responsive and consistent interface.                              |
| Three.js          | r187 (npm 0.187.x)                   | TBD                  | Display models, place/move/rotate equipment, and represent connections and pipes. |
| WebGL             | 2.0                                  | TBD per browser      | Hardware-accelerated graphics for the 3D design workspace.                 |
| HTML / CSS        | HTML Living Standard / current CSS  | N/A                  | Structure and presentation of the web interface.                            |

The web application is the primary environment for designers to perform calculations, select equipment, create 2D/3D layouts, compare alternatives, view the BOQ, and prepare proposals.

### 2.2. Application & Domain Layer – Backend and Business Logic

| Technology              | Proposed version                                                | Actual version    | Purpose                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Node.js                 | 24.x LTS                                                         | TBD               | Shared runtime for the backend and web build tools.                                                                          |
| NestJS                  | 11.x                                                             | TBD               | REST API, authentication, authorization, project management, and business modules.                                           |
| TypeScript              | 5.9.x                                                            | TBD               | Develop business logic and enforce data types.                                                                               |
| npm                     | Version compatible with Node.js 24.x; pin after verification     | TBD               | Manage dependencies for the web application and backend.                                                                     |
| Calculation Engine      | RASora internal module; version 1.0 proposed for the formula baseline | TBD          | Calculate biomass, tank volume, feed quantity, treatment load, biofiltration, flow, hydraulics, and pump selection within the approved scope. |
| Rule-based Verification | RASora internal module; version 1.0 proposed for the rule set    | TBD               | Check data, capacity suitability, layout conflicts, and design consistency.                                                 |
| BOQ & Design Versioning | RASora internal module; versioned with API releases              | TBD               | Aggregate equipment and costs, compare alternatives, and retain design version history.                                     |

The proposed backend follows the modular monolith approach in ADR-001. Each module has a distinct responsibility, even though they are deployed as a single application. The backend manages calculation and review results; the frontend does not replace the engineering calculation engine. Formula/rule versions are tracked independently from package versions and project design versions.

### 2.3. Data Layer – Databases and Storage

| Technology                  | Proposed version                       | Actual version    | Purpose                                                                                                               |
| --------------------------- | --------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL                  | 17.x                                    | TBD               | Primary business data source: users, projects, parameters, results, equipment, BOQs, versioning, and financial data. |
| MongoDB                     | 8.0.x                                   | TBD               | Flexible metadata and activity records within the assigned data design scope.                                     |
| Database driver / ORM / ODM | TBD – finalize based on the skeleton and testing | TBD         | Access databases, manage migrations, and map data.                                                                 |
| File storage                | Docker volume or object storage (TBD)   | TBD               | Store 3D models, documents, and proposals with access controls.                                                      |
| glTF / GLB                  | glTF 2.0 (proposed 3D asset format)      | TBD               | Store/transfer equipment models for the design workspace.                                                          |

PostgreSQL and MongoDB must have clearly defined data ownership boundaries. Do not maintain two authoritative business records that can be updated independently. The Data Design document describes the schema, mapping, migrations, and specific model storage type.

### 2.4. Mobile Layer – Mobile Application

| Technology                           | Proposed version                                                   | Actual version    | Purpose                                                        |
| ------------------------------------- | ------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------- |
| Flutter                               | 3.50.x stable                                                       | TBD               | Develop mobile interfaces tailored to user roles.               |
| Dart                                  | SDK bundled with Flutter 3.50.x; confirm with `flutter --version`   | TBD               | Programming language for the mobile application.                |
| Android SDK / Gradle / JDK            | Per the selected compatible Flutter toolchain                       | TBD               | Build the Android demo application; finalize based on project configuration. |
| API / state management libraries      | TBD                                                                 | TBD               | Connect to the backend, manage state, and handle errors.        |

The mobile application supports Head Designers in tracking and approving designs, Customers in viewing summaries and responding to proposals, and Admins in using management features within the SRS scope. Do not assume that mobile provides the same full 3D editing functionality as the web application. The team must confirm the Android/iOS platform scope.

### 2.5. Integration & Security Layer – Communication, Authentication, and AI

| Technology / Protocol | Proposed version                            | Actual version    | Purpose                                                                 |
| --------------------- | -------------------------------------------- | ----------------- | ----------------------------------------------------------------------- |
| REST API              | API version v1 proposed                      | TBD               | Communication between the web application, mobile application, and backend. |
| JSON                  | RFC 8259                                     | N/A               | Data interchange format.                                                |
| OpenAPI               | 3.0.x (proposed)                             | TBD               | Specify endpoints, inputs, outputs, error codes, and API contracts.     |
| Google sign-in        | OAuth 2.0 / OpenID Connect 1.0               | TBD configuration | Sign in with Google as required for accounts; Google passwords are not stored. |
| RBAC                  | Internal rules per SRS                       | TBD               | Authorization by role and project-level access.                          |
| HTTPS / TLS           | TLS 1.2 or later; prefer 1.3 when compatible | TBD configuration | Encrypt web/API and external service connections.                        |
| AI service            | Provider, API version, and model ID: TBD     | TBD               | Explain findings from rule-based checks and assist with design reviews.  |

The backend is responsible for checking access permissions and the validity of operations. Select the session/token mechanism, authentication library, and OAuth configuration during detailed design. AI does not replace formulas, independently certify that a design meets engineering standards, or have approval authority.

### 2.6. Infrastructure & Deployment Layer

| Technology     | Proposed version                                      | Actual version    | Purpose                                                              |
| -------------- | ------------------------------------------------------ | ----------------- | -------------------------------------------------------------------- |
| Docker Engine  | 29.x (proposed baseline)                               | TBD               | Package the web application, API, and dependent services.             |
| Docker Compose | CLI v5.x or v2.x compatible with the tested environment | TBD             | Manage containers, networks, and volumes; standardize on one version line. |
| GitHub Actions | SaaS; pin version/action refs in the workflow          | TBD workflow      | CI/CD, builds, testing, and staging deployment.                       |
| Linux/VPS      | Supported Linux LTS release; distribution and release TBD | TBD           | Staging and demo server.                                              |
| Reverse proxy  | Nginx or equivalent; release TBD                       | TBD               | HTTPS and access routing.                                             |
| Git            | 2.x; select a security-maintained release              | TBD               | Manage source code, branches, commits, and release tags.              |
| GitHub         | SaaS (N/A)                                             | N/A               | Repository, pull requests, and reviews.                               |

Separate Development, Staging, and Production/Demo environments. Select the server provider, image tag/digest, resources, and storage after the team confirms the budget and NFRs. Do not pin a release to the `latest` tag. See ADR-003.

### 2.7. Testing, Documentation & Project Management

| Tool                     | Proposed version                                              | Actual version    | Purpose                                           |
| ------------------------ | -------------------------------------------------------------- | ----------------- | ------------------------------------------------- |
| Jest                     | Version compatible with the NestJS skeleton (TBD)              | TBD               | Unit/integration tests, including calculations and API tests. |
| Flutter test             | Bundled with the Flutter SDK                                    | TBD               | Mobile unit and widget tests.                           |
| ESLint / Prettier        | Version compatible with existing dependencies (TBD)            | TBD               | Check and format TypeScript source code.                 |
| Postman or equivalent    | TBD                                                            | TBD               | Manual API testing and demo collections.                 |
| Jira                     | SaaS (N/A)                                                     | N/A               | Manage Sprints, tasks, bugs, and work traceability.       |
| Markdown / Mermaid       | Per the repository renderer                                    | TBD               | ADRs, technology stack, documentation, and architecture diagrams. |
| LaTeX / XeLaTeX          | Documentation build environment version TBD                    | TBD               | Author and build BRD and SRS using the existing structure. |
| Draw.io / Figma          | Supporting design tools (not necessarily runtime dependencies) | N/A               | UML/architecture diagrams and interface design.          |

## 3. Version and Compatibility Checks

The target versions are proposed for discussion and are not assumed to be the latest versions or a tested configuration. Next.js 16 requires at least Node.js 20.9 and TypeScript 5.1; NestJS 11 requires Node.js 20 or later. Node.js 24 LTS is proposed as the long-term runtime, but all existing packages, builds, and tests must still be checked before adoption.

From the actual directory containing the Node.js project (the current repository or each application after monorepo organization), run:

```bash
node --version
npm --version
npm ls --depth=0
```

From the Flutter application directory or a machine with the SDK installed, run:

```bash
flutter --version
dart --version
flutter doctor -v
flutter pub deps --style=compact
```

In the deployment environment or on a machine with the tools installed:

```bash
git --version
docker --version
docker compose version
```

Check the databases by running `SELECT version();` on PostgreSQL and `db.version()` in the MongoDB shell after connecting to the correct environment.

| Component      | Source for confirming the exact version                                        |
| -------------- | ------------------------------------------------------------------------------- |
| Node.js / npm  | Version command output, engines/packageManager fields, CI configuration, and Dockerfile. |
| Web / Backend  | package.json and its corresponding lockfile (for example, package-lock.json if using npm). |
| Flutter / Dart | flutter --version, pubspec.yaml, pubspec.lock, SDK configuration, and CI.       |
| Database       | Server version query results, image tag/digest, and deployment configuration.  |
| Infrastructure / CI | Dockerfile, compose.yaml, GitHub Actions workflow, and server configuration. |
| AI             | Provider, API version, and model ID configured by the backend; do not record secrets. |

## 4. Version Management Requirements

- Standardize the Node.js version line and dependency management tool across development, CI, and relevant containers.
- Commit each application's lockfile; record the exact tested versions, not only the semver ranges in the manifest.
- Select maintained, security-checked patch releases; do not automatically upgrade major versions during a Sprint.
- When changing the stack or a critical dependency, assess compatibility, rerun tests, and update this document and the relevant ADR if the architectural decision changes.
- Do not store passwords, API keys, OAuth secrets, or real customer data in documentation or Git.
- Internal modules must track calculation/rule model versions and API contracts as appropriate. Do not conflate these with business DesignVersions.

## 5. RAS-14 Completion Checklist

- [x] List the technologies and purposes by layer.
- [x] Propose version lines for core components and link them to the Group 1 ADRs.
- [ ] Check the actual versions in the repository and on team members' machines; complete the necessary TBD fields.
- [ ] Finalize the ORM/ODM, AI provider/model, mobile scope, testing tools, and infrastructure.
- [ ] Run builds, basic tests, and integration checks to confirm version compatibility.
- [ ] Hoàng Gia Bảo reviews and approves the document.
- [ ] Commit the document to `docs/02-architecture/tech-stack.md` and link the PR in Jira RAS-14.
