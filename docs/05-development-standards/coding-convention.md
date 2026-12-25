# RASora – Coding Convention

| Information  | Content                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| Project      | RASora – 3D Engineering Design Platform for Recirculating Aquaculture Systems |
| Updated Date | 22/12/2026                                                                    |
| Author       | Văn Ngọc Phương                                                               |
| Reviewer     | Hoàng Gia Bảo – Project Leader (planned)                                      |
| Status       | Proposed – Awaiting review                                                    |

## 1. Purpose and Scope

This document defines code style, naming, and source-code organization in RASora to promote consistency, readability, testability, and maintainability across the team.

These conventions apply to the web frontend (Next.js, React, TypeScript, Tailwind CSS, Three.js), backend (NestJS, TypeScript), mobile app (Flutter, Dart), databases, and RAS calculation and design-verification modules.

The directory structures and formatting rules below are proposed as a Sprint 0 baseline based on the Technology Stack Document. When applying them, check the existing skeleton, formatter/linter configuration, and ADRs; do not unilaterally change the agreed architecture or dependencies. Examples use illustrative business names and are not approved API specifications or schemas.

## 2. General Coding Style

### 2.1. Formatting

| Rule                | TypeScript / JavaScript                   | Dart                                 |
| ------------------- | ----------------------------------------- | ------------------------------------ |
| Encoding            | UTF-8                                     | UTF-8                                |
| Indentation         | 2 spaces                                  | 2 spaces                             |
| Quotes              | Single quotes; follow formatter for JSX   | Single quotes                        |
| Semicolon           | Use semicolons                             | Use semicolons as required by Dart syntax |
| Line length         | Target 100 characters; prefer formatter   | Target 80 characters; prefer formatter |
| Line ending         | LF                                        | LF                                   |
| Trailing whitespace | None                                      | None                                 |
| End of file         | End with a newline                        | End with a newline                   |

The reviewed shared formatter/linter configuration is authoritative if it differs from this table. Do not reformat unrelated files in the same Pull Request.

### 2.2. Code readability and maintainability

- Give each function, class, and module a clear responsibility; separate logic when a function handles multiple business concerns.
- Prefer meaningful English names; avoid vague names such as `a`, `temp1`, and `data2` in business logic.
- Do not duplicate business logic; reuse functions or modules with the same responsibility.
- Prefer `const`; use `let` only when a value must change. Do not use `var` in TypeScript.
- Make data types explicit at module, DTO, and API boundaries; avoid `any` and validate `unknown` data before using it.
- Avoid magic numbers, magic strings, and deeply nested conditionals.
- Group imports in this order: external libraries, internal modules, then relative paths; remove unused imports.
- Comments should explain reasons, assumptions, or special conditions, not restate each line of code. Include a task ID in TODOs when available.
- Do not commit unused experimental code, temporary console/debug logs, or commented-out code.

## 3. Naming Convention

### 3.1. General Naming Rules

| Item                                        | Convention                                                 | Example                                  |
| ------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| Variables, properties                       | camelCase                                                  | `projectId`, `tankVolumeM3`              |
| Functions, methods                          | camelCase, starting with a verb                            | `calculateBiomass()`, `validateDesign()` |
| Boolean                                     | camelCase, with the is/has/can/should prefix               | `isApproved`, `hasCollision`             |
| Class, interface, type, enum                | PascalCase                                                 | `ProjectService`, `DesignVersion`        |
| Global or module-level TypeScript constants | UPPER_SNAKE_CASE                                           | `MAX_RETRY_ATTEMPTS`                     |
| React component                             | PascalCase                                                 | `EquipmentPanel`                         |
| React hook                                  | camelCase, with the use prefix                            | `useDesignWorkspace`                     |
| Standard TypeScript filenames/directories   | kebab-case                                                 | `design-version.service.ts`              |
| React component filenames                    | PascalCase (except framework-defined special files)        | `EquipmentPanel.tsx`                     |
| Dart filenames/directories                   | snake_case                                                 | `project_detail_screen.dart`             |
| Dart constants and variables                 | lowerCamelCase                                             | `defaultPageSize`                        |
| Environment variables                       | UPPER_SNAKE_CASE                                           | `DATABASE_URL`                           |
| File Markdown                               | kebab-case                                                 | `coding-convention.md`                   |

Preserve special filenames required by the framework and repository structure, such as `page.tsx`, `layout.tsx`, `main.dart`, and `README.md`.

### 3.2. Backend naming

| Component  | Filename                   | Class name           |
| ---------- | -------------------------- | -------------------- |
| Module     | `projects.module.ts`       | `ProjectsModule`     |
| Controller | `projects.controller.ts`   | `ProjectsController` |
| Service    | `projects.service.ts`      | `ProjectsService`    |
| Repository | `projects.repository.ts`   | `ProjectsRepository` |
| DTO        | `create-project.dto.ts`    | `CreateProjectDto`   |
| Entity     | `project.entity.ts`        | `Project`            |
| Guard      | `project-access.guard.ts`  | `ProjectAccessGuard` |
| Test       | `projects.service.spec.ts` | —                    |

Use consistent business terminology across DTOs, services, documentation, and data. Avoid generic class suffixes such as `Manager` or `Helper` when the specific responsibility can be expressed.

### 3.3. Naming for RAS Engineering

For engineering data, variable names must indicate the measured quantity and unit unless the unit is managed by a dedicated data type.

| Quantity                 | Example                  |
| ------------------------ | ------------------------ |
| Tank volume (m³)         | `tankVolumeM3`           |
| Biomass (kg)             | `biomassKg`              |
| Stocking density (kg/m³) | `stockingDensityKgPerM3` |
| Flow rate (m³/h)         | `flowRateM3PerHour`      |
| Temperature (°C)         | `waterTemperatureC`      |
| Dissolved oxygen (mg/L)  | `dissolvedOxygenMgPerL`  |
| Length (m)               | `pipeLengthM`            |
| Formula version          | `formulaVersion`         |

## 4. Standard Service Structure

### 4.1. Backend module structure

Organize the backend as a modular monolith, as proposed in the Technology Stack document. Each business module has a clearly defined responsibility boundary. Do not assume that every module will be deployed as a separate microservice.

Example structure for a NestJS module inside the backend source directory:

```text
src/
├── main.ts
├── app.module.ts
├── config/
├── common/
│   ├── guards/
│   ├── filters/
│   └── pipes/
└── modules/
    └── projects/
        ├── projects.module.ts
        ├── projects.controller.ts
        ├── projects.service.ts
        ├── projects.repository.ts
        ├── dto/
        │   ├── create-project.dto.ts
        │   └── update-project.dto.ts
        ├── entities/
        │   └── project.entity.ts
        └── projects.service.spec.ts
```

Create directories or classes only when the module needs them. Follow the selected skeleton and ORM/ODM for actual module locations, data access patterns, and entity files.

| Component                | Responsibility                                                           |
| ------------------------ | ------------------------------------------------------------------------ |
| Module                   | Declares dependencies, controllers, providers, and the module's exports. |
| Controller               | Receives HTTP requests, calls services, and returns responses per the API contract. |
| DTO                      | Describes and validates input/output data at the API boundary.           |
| Service                  | Handles business logic, orchestrates operations, and checks business conditions. |
| Repository / Data access | Reads and writes data; avoids direct queries in controllers.             |
| Entity / Model           | Represents business data and storage structures according to the data design. |
| Guard                    | Controls authentication and access permissions.                           |
| Filter / Pipe            | Handles exceptions and shared data validation/transformation.            |
| Test                     | Verifies business behavior, error cases, and integration as needed.      |

Reference processing flow:

```text
Client → Controller → Service → Repository → Database
                         ↓
              Calculation / Verification
```

- Controllers must not contain engineering formulas or direct database queries.
- Services receive dependencies through injection; do not create a database connection for each request.
- Other modules use exported contracts or suitable interfaces and do not directly access a module's private data.
- Do not create circular dependencies between modules.
- Encapsulate external integrations, such as Google sign-in and AI, in suitable adapters/providers.
- If the implementation separates services according to an approved ADR, each service needs its own business boundary, configuration, tests, and communication contract; retain these layering principles.

### 4.2. Frontend structure

Example web frontend organization if the repository uses the Next.js App Router:

```text
src/
├── app/
├── components/
│   └── ui/
├── features/
│   └── design-workspace/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── utils/
├── lib/
└── styles/
```

- `app/`: routes, layouts, and pages.
- `components/`: reusable UI components.
- `features/`: business-function groups of logic, components, and data types.
- `services/`: API client layer; do not embed all API-calling logic directly in the UI.
- `hooks/`: reusable React logic.
- `lib/`, `utils/`: shared code; do not centralize all business logic in a single utilities directory.

### 4.3. Mobile structure

Example feature-based Flutter structure:

```text
lib/
├── main.dart
├── core/
│   ├── config/
│   ├── network/
│   └── widgets/
└── features/
    └── projects/
        ├── data/
        ├── domain/
        └── presentation/
test/
```

Separate UI, state/business logic, and API access. Do not mandate a specific state-management library before the Technology Stack is finalized.

## 5. Frontend and 3D Coding Standards

- Components focus on rendering and interaction; move complex behavior into separate hooks or modules.
- Props, state, and API responses must have explicit types.
- Use client-side logic only where interaction, the browser, or WebGL is required; keep secrets and authorization in the backend.
- Use Tailwind CSS and shared components to reduce duplicated UI.
- Provide suitable loading, empty, error, and success states for API operations.
- Separate scene, camera, 3D object, and equipment selection/movement/rotation logic from ordinary UI.
- Standardize coordinate systems, dimension units, axis directions, and rotation conventions according to the approved 3D design; make conversions explicit when exchanging data.
- Dispose of component-owned geometry, materials, textures, and listeners when no longer used; do not dispose of shared resources.
- Persisted design data must not depend directly on Three.js runtime objects; convert through a consistent model/DTO.
- Authoritative engineering calculations and approvals must come from the backend, not solely from data displayed on the client.

## 6. Engineering Calculation and Verification Standards

- Separate RAS calculations and verification rules from controllers, UI, and database access logic.
- Each formula needs a description of its source, scope, input/output units, assumptions, and version.
- Check for missing or non-finite data, incorrect units, out-of-scope values, and division by zero before returning results.
- Convert to consistent units before calculating; do not round intermediate results unless technically required.
- Preserve traceability for inputs, units, assumptions, formula version, and related design version.
- The same inputs and formula version must produce consistent results; test against reference datasets and approved tolerances.
- Rule-based verification must return clear error information identifying the rule and affected object.
- AI only explains results and assists review; it does not replace formulas or approve designs automatically.

Example demonstrating naming conventions and input validation (not an approved RAS design formula):

```typescript
export function calculateBiomassKg(
  fishCount: number,
  averageFishWeightKg: number,
): number {
  if (!Number.isSafeInteger(fishCount) || fishCount < 0) {
    throw new RangeError('Fish count must be a non-negative integer.');
  }

  if (!Number.isFinite(averageFishWeightKg) || averageFishWeightKg < 0) {
    throw new RangeError(
      'Average fish weight must be non-negative and finite.',
    );
  }

  const biomassKg = fishCount * averageFishWeightKg;

  if (!Number.isFinite(biomassKg)) {
    throw new RangeError('Calculated biomass must be finite.');
  }

  return biomassKg;
}
```

## 7. API and Data Convention

Follow [API Conventions](../04-api-specification/api-conventions.md) and the relevant service's OpenAPI specification. The current API contract is authoritative for endpoints, HTTP methods, requests/responses, error codes, versioning, and pagination. Do not define conflicting contracts in this document.

Additional rules:

- Validate data in the backend; frontend validation is only for user experience.
- Do not return entities directly when they contain internal fields or sensitive data; map them to response DTOs per the contract.
- Use versioned database migrations; do not make unilateral schema changes to shared environments.
- PostgreSQL is the primary source for business data; MongoDB stores flexible data within the scope defined in the Data Design. Do not maintain two independent authoritative sources for business data.
- Align table, column, and collection naming with the Data Design; prefer snake_case for PostgreSQL table/column names if the schema has no convention.
- Contracts must clearly specify data types, units, and representations for currency, timestamps, measurements, and IDs.
- Use appropriate transactions for operations that must keep design, equipment, and BOQ data consistent.

## 8. Error Handling, Logging and Security

- Distinguish validation, authentication, authorization, not-found, conflict, and system errors.
- Do not use `try/catch` merely to suppress errors. Convert business errors into API responses according to shared conventions.
- Do not expose stack traces, database queries, or secrets to users.
- Use the application's centralized logger; include request and module context and a trace ID where appropriate.
- Do not log tokens, passwords, API keys, OAuth secrets, or unnecessary private data.
- Do not hard-code connection information or credentials. `.env.example` should contain only variable names and non-sensitive sample values.
- Check role-based (RBAC) and project-level access in the backend before reading or modifying data.
- Validate uploaded files by type, size, and access permissions; validate data before passing it to 3D or document processors.
- Do not trust AI results or client-provided data without validation.

## 9. Code Quality and Testing

| Component     | Tools per Technology Stack                    | Requirement                                               |
| ------------- | --------------------------------------------- | --------------------------------------------------------- |
| Web / Backend | ESLint, Prettier                              | No lint errors; consistently formatted source code.       |
| Backend       | TypeScript, Jest                              | Type checking and relevant unit/integration tests.        |
| Mobile        | Dart formatter, Flutter analyze, Flutter test | Formatting, static analysis, and relevant tests.          |
| API           | OpenAPI and API testing tools                 | Requests/responses conform to the contract.               |
| CI            | GitHub Actions                                | Automate checks through the team's configured workflow.  |

Run the relevant commands from the application directory. For Node.js, the script names below are examples if they are defined in `package.json`; use the actual script names in the repository.

```bash
npm run lint
npm run build
npm test
```

```bash
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
```

Prioritize tests for authentication/authorization, project and design-version management, the RAS calculation engine, rule-based checks, saving 3D layouts, BOQ calculations, and edge cases. Test data must not contain real customer information.

## 10. Pull Request Review Checklist

Before requesting review:

- [ ] Filenames and class/function/variable names follow the naming conventions.
- [ ] Code is formatted, lint-clean, and passes type checks.
- [ ] Modules have appropriate responsibilities; controllers contain no complex business logic.
- [ ] Data is validated, errors are handled, and access is protected.
- [ ] No secrets, debug logs, or sensitive data are exposed.
- [ ] Relevant calculation logic includes units, assumptions, and reference tests.
- [ ] The build and relevant tests pass.
- [ ] API contracts, documentation, and migrations are updated when needed.
- [ ] The Pull Request links to a Jira task and has been reviewed according to the team process.

## 11. RAS-24 Completion Criteria

- [x] Define the coding style conventions.
- [x] Define the naming conventions.
- [x] Define the standard service structure.
- [x] Add frontend, backend, mobile, and calculation-module conventions aligned with the Technology Stack.
- [ ] Compare against the actual source structure, formatter/linter configuration, and API conventions.
- [ ] Have the Project Leader or assigned reviewer review and agree on the conventions.
- [ ] Commit the document, create a Pull Request, and link it to Jira RAS-24.

## 12. References

- [Technology Stack Document](../02-architecture/tech-stack.md)
- [Architecture Decision Records](../02-architecture/adr/)
- [Software Requirements Specification](../01-requirements/srs/)
- [API Conventions](../04-api-specification/api-conventions.md)
- [OpenAPI Specifications](../04-api-specification/openapi/)
