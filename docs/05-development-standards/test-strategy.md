# RASora – Test Strategy (Short Version)

| Information         | Content                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| Project             | RASora – 3D Engineering Design Platform for Recirculating Aquaculture Systems |
| Date created        | 22/12/2026                                                                    |
| Author              | Văn Ngọc Phương                                                               |
| Planned reviewer    | Hoàng Gia Bảo – Project Leader                                                |
| Status              | Proposed – Awaiting team approval                                             |

## 1. Purpose and Scope

Establish a shared testing strategy for RASora to ensure that functionality meets requirements, data remains consistent across modules, and critical defects are found before merging or release.

The scope includes the Next.js/Three.js web app, NestJS backend, Flutter app, PostgreSQL/MongoDB, REST APIs, the RAS engineering calculation engine, 3D design, BOQ (Bill of Quantities), rule-based checks, AI assistance, and proposal versioning and approval workflows.

## 2. Test Levels

| Level                    | Objective                                                        | RASora test scope                                                                                                                                                                                                                     | Planned tools                                                                                   |
| ------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Unit Testing             | Test individual functions, classes, and business modules.       | RAS formulas, unit conversions, input validation, BOQ calculations, verification rules, and component/hook logic. Compare results against approved reference calculations. | Jest for NestJS; Dart/Flutter test; frontend test framework to be selected by the team. |
| Integration Testing      | Verify that components work together and persist data correctly. | Controller–service–database, migrations, transaction rollback, DesignVersion persistence, calculations–layout–BOQ, access control, background jobs, retries, and idempotency. | Jest, PostgreSQL/MongoDB test databases, Docker Compose. |
| Contract Testing         | Ensure the backend and applications use the same communication contracts. | Compare requests/responses, HTTP status codes, error formats, data types, units, required fields, and API versions with OpenAPI. Verify that web/mobile clients can consume valid sample responses and handle error responses; detect breaking changes. | OpenAPI validation and HTTP testing tools; Jest/Postman or equivalent. |
| End-to-End (E2E) Testing | Test complete business workflows from the user's perspective. | Sign in, create a project, enter parameters, calculate, select equipment, arrange the 3D layout, view BOQ, verify, review/approve, and view a proposal by role. Test mobile flows covered by the SRS. | Playwright (proposed for web), Flutter integration_test (proposed for mobile), staging environment. |

Prioritize automating unit, integration, and contract tests; keep the number of E2E tests sufficient to cover key workflows. Complex 3D operations require both automated tests and visual checks using fixed scenarios. Add tools as dependencies only after the team confirms compatibility with the Tech Stack.

## 3. Coverage Targets

| Scope                                         | Proposed target                                                                                    | Verification method                                                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Calculation Engine and Rule-based Verification | Branch coverage >= 80% for each critical module, per NFR-16 in SRS v0.3. | Jest Coverage report; ensure valid, invalid, and edge branches are tested. |
| Backend business logic                        | Line coverage >= 70% for backend business code (additional target, pending team approval). | Coverage report; exclude generated files and non-business configuration according to the agreed list. |
| API Contract                                  | 100% of endpoints implemented in the release scope have a corresponding contract test. | Compare tests with OpenAPI; run success and applicable error/authorization cases for each endpoint. |
| Critical E2E flows                            | 100% of critical E2E flows identified for the release have at least one test, all passing before release. | Test/smoke-test results on staging against the role matrix. |
| Must-have requirements                        | 100% of Must requirements in the release scope have a traceable test case or acceptance criterion. | FR/NFR–Test Case matrix; do not equate traceability with code coverage. |

Branch coverage is the proportion of code branches executed; line coverage is the proportion of code lines executed. Coverage does not replace checks of formula correctness, assertions, or error cases. Do not lower thresholds or exclude business code merely to meet targets.

## 4. Critical Test Scenarios

- **Identity & Access:** Google sign-in, sign-out, session expiration, RBAC, and cross-project access. Use mock accounts or test identities in automated testing; test Google integration on staging with an authorized test account.
- **Engineering Calculation & Verification:** Nile tilapia golden cases, SI units, missing/invalid inputs, boundary values, and formula-version traceability; target relative error <= 1% for non-zero reference arithmetic calculations, or an approved absolute error when results are near zero (NFR-01). This is not a tolerance for real-world biological design.
- **Design Workspace & BOQ:** add/rotate/move equipment, connect components, save and open layouts, handle conflicts, calculate quantities/costs, and synchronize with the correct DesignVersion. Published versions must not be overwritten.
- **Review & Proposal:** submit a design, review it, publish a proposal for the correct version, verify Head Designer/Designer/Customer permissions, download PDFs, and confirm/respond as defined by the SRS.
- **Background Job & AI:** AI failures/timeouts, file export failures, restarts, retries, and reruns that do not create duplicate data; AI must not change rule-based results or approve designs automatically.
- **Non-functional Testing:** Apply the Test Plan from [Preliminary NFRs](../02-architecture/preliminary-nfrs.md), including API p95 <= 2 seconds with 10 concurrent sessions, median 3D FPS >= 30 on a reference project, security, staging availability >= 99%, backup, and recovery. Load, duration, and configuration tests must follow the measurement conditions specified in the NFR.

## 5. Test Execution and Quality Gate

| Stage                   | Activities                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Local development       | Developers write tests for changed functionality and run lint, type checks, and related tests before committing. |
| Pull Request            | GitHub Actions CI runs the build, unit, integration, and contract tests, and checks coverage for the changed scope; contract changes must test relevant consumers. Review tests and results before merging. |
| Staging / Sprint review | Run E2E, regression, smoke, and planned NFR tests; use a database and mock data separate from the release environment. |
| Demo / Release          | All required release tests must pass; no unresolved blocker or critical defects may remain, and approved Must criteria and coverage targets must be met. The Project Leader confirms before release. |

Each test case has a test ID, FR/NFR or Jira task reference, preconditions, data, execution steps, expected result, and actual result. Record defects in Jira with severity, reproduction steps, and evidence; after a fix, rerun the corresponding test and related regression tests.

Do not use real customer data, unauthorized real credentials, or the production environment for destructive tests.

## 6. RAS-26 Completion Checklist

- [x] Define four test levels: Unit, Integration, Contract, and E2E.
- [x] Define scope and coverage targets.
- [x] Align the strategy with the SRS, NFR, Tech Stack, and ADRs.
- [ ] Compare against the SRS/Tech Stack and actual test tools; finalize additional coverage thresholds.
- [ ] Have a reviewer approve the document and change its status to Accepted.
- [ ] Commit the document, create a Pull Request, and link it to Jira RAS-26.
