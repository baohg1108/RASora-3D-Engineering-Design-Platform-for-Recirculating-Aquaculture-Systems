# ADR-005 – Synchronous and Asynchronous Messaging (Sync/Async Messaging)

| Information | Content |
| --- | --- |
| Project | RASora |
| Date | 22/12/2026 |
| Author | Văn Ngọc Phương |
| Proposed approver | Hoàng Gia Bảo – Project Leader |
| Status | Proposed – Awaiting team approval |

## 1. Context

RASora must handle multiple types of business operations: login, project management, parameter entry, engineering calculations, 3D layout, BOQ aggregation, design verification, AI-assisted explanations, and proposal export.

Some operations must return results immediately so users can continue designing. Heavy tasks such as document export, full-model verification, or AI calls may take longer and depend on external services. If every operation must complete within one HTTP request, response times may increase and supporting-task failures may affect the main business workflow.

ADR-001 selects REST API and proposes a Modular Monolith. ADR-004 defines module data ownership. A suitable communication approach is therefore needed without adding unnecessary distributed infrastructure to the MVP.

## 2. Decision

Combine **Synchronous Communication** and **Asynchronous Processing** according to the nature of each operation.

- The Next.js web application and Flutter mobile application communicate with NestJS through REST API, JSON, and an OpenAPI contract.
- Backend modules communicate synchronously through published services/interfaces within the same NestJS application; internal HTTP calls between modules are not required.
- Use asynchronous processing for long-running tasks, tasks that can run later, or tasks dependent on external services.
- The MVP uses durable job/outbox tables in PostgreSQL and a backend background processor. Non-critical internal events may use in-process events after commit. Do not use in-memory-only events for work that must complete.
- RabbitMQ, Kafka, and Redis are not required components of the stack. Consider a message broker only when worker/service separation, increased load, or a clear distributed-communication requirement arises.

### 2.1. Business Operation Classification

| Operation | Mode | Rationale |
| --- | --- | --- |
| Login, authentication, authorization | Synchronous | Identity and permissions must be confirmed before the operation. |
| Create, update, and retrieve project information | Synchronous | The save result and data validity must be reported immediately. |
| Look up the catalog and reference parameters | Synchronous | Designers need results to continue making selections. |
| Ordinary RAS calculations | Synchronous | Return results so users can continue designing; move heavy calculations to jobs if needed. |
| Save a layout and create a design version | Synchronous | Confirm the save and consistent revision before returning a result. |
| Ordinary BOQ aggregation | Synchronous | Return the estimate immediately when processing meets NFRs; use background processing for large workloads. |
| Rule-based verification | Synchronous or asynchronous | Run quick checks during editing; use a job for full-design verification if needed. |
| Request an AI explanation of verification results | Asynchronous | Isolate AI latency and failures from official verification results. |
| Generate a proposal/PDF | Asynchronous | Processing and file storage may take time. |
| Record supporting activity logs | Asynchronous | Does not block the main response; required business audit records are still written in the same transaction. |
| Approve or reject a proposal | Synchronous | Must check permissions, version, and conditions, then confirm the official status is saved. |

Choose synchronous or asynchronous processing for a specific calculation or task based on performance measurements; do not promise processing times before testing.

### 2.2. Synchronous Communication Flow

```mermaid
sequenceDiagram
    participant C as Web / Mobile
    participant A as NestJS API
    participant S as Business Module
    participant D as PostgreSQL
    C->>A: REST request
    A->>A: Authenticate and authorize
    A->>S: Validate and execute
    S->>D: Read/write transaction
    D-->>S: Result
    S-->>A: Business result
    A-->>C: HTTP response
```

- Validate inputs, business state, and access permissions before processing.
- Confirm an operation succeeded only after required data has been saved.
- Apply appropriate timeouts to external service calls; never wait indefinitely.
- Follow the response and error-code contracts in the project's API Conventions and OpenAPI.

### 2.3. Asynchronous Processing Flow

Example: a user requests a proposal PDF for a design version.

```mermaid
sequenceDiagram
    participant C as Web / Mobile
    participant A as NestJS API
    participant D as PostgreSQL Job Store
    participant W as Background Processor
    participant F as File Storage
    C->>A: Request proposal generation
    A->>A: Check access and design revision
    A->>D: Persist job and design reference
    A-->>C: 202 Accepted + jobId
    W->>D: Claim queued job
    W->>F: Generate and save proposal
    W->>D: Save result and mark succeeded
    C->>A: Request job status
    A->>D: Read authorized job
    A-->>C: Job status and result reference
```

The API acknowledges task acceptance only after the job has been durably saved. HTTP 202, jobId, and the endpoint structure in the diagram are proposed contracts and must be aligned with API Conventions and OpenAPI before implementation.

Each job stores at least:

| Field | Purpose |
| --- | --- |
| jobId, jobType | Task identifier and type. |
| projectId, designVersionId, inputRevision | Identify the correct project, version, and input revision. |
| requestedBy | Requester identity; permissions must not be inherited from client-supplied data. |
| status | QUEUED, PROCESSING, SUCCEEDED, or FAILED. |
| attempts, nextAttemptAt | Control retries. |
| createdAt, updatedAt | Track timestamps and detect stuck jobs. |
| resultRef, errorCode | Result reference or safe error code. |

### 2.4. Messaging Processing Rules

- If a business change must produce an event or job, persist the business data and job/outbox record in the same PostgreSQL transaction; process it only after commit.
- The processor claims jobs atomically, using a lock/lease and expiry so jobs can be recovered if a worker stops.
- Assume jobs may run more than once after failures. Use idempotency keys, uniqueness constraints, and state checks before writing to prevent duplicate results or proposals.
- Retry only transient failures, with increasing delays and a configured attempt limit. End invalid business operations immediately.
- For file creation or external service calls, do not assume all actions can be rolled back with the database; define how to reconcile results and clean up partial data.
- Attach projectId, designVersionId, revision, and trace identifiers to jobs or events. Do not include tokens, secrets, or unnecessary sensitive data in payloads.
- Recheck project/version state, permissions, and publication conditions before performing sensitive tasks. If inputs have changed, associate results only with the original revision and do not replace current results.
- Do not automatically approve designs based on AI results. If AI fails or is unavailable, rule-based findings are still saved and displayed separately.
- The data-owning module is the only authority allowed to modify its data, per ADR-004.
- Agree on event contract versions, timeout/retry parameters, and load limits before implementation.

### 2.5. Proposed Event/Job List

| Event or job type | Task |
| --- | --- |
| DesignInputsUpdated | Mark dependent results for rechecking; update business-critical status synchronously in the transaction. |
| DesignVerificationRequested | Run full design-version verification when background processing is needed. |
| AiExplanationRequested | Generate an explanation from saved rule-based results. |
| ProposalGenerationRequested | Export a proposal from data for the specified version. |
| ActivityRecorded | Record supporting activity within the Data Design scope. |

These names describe proposed contracts; they do not imply that the repository already has an event bus or these handlers.

## 3. Rationale

| Approach | Advantages | Limitations |
| --- | --- | --- |
| All synchronous | Easy to implement and returns results directly. | Long-running tasks consume resources, may time out, and depend on external services. |
| All asynchronous through a broker | Components can process independently and scale. | Adds complexity and may not meet operations that need immediate results. |
| Combined REST, internal calls, and durable jobs (proposed) | Supports interactive workflows and background tasks while keeping the MVP stack lean. | Requires management of job state, retries, failures, and eventual consistency of supporting data. |

The combined approach suits a Modular Monolith and a small team. If scaling is needed, jobs/outbox provide a starting point for separating the background processor or integrating a message broker without changing the main business workflow.

## 4. Consequences

### 4.1. Benefits

- Users receive prompt acknowledgment for tasks processed in the background.
- AI or PDF-generation failures do not have to discard saved calculation and verification results.
- Reduces coupling between modules and enables background-task scaling.
- Jobs have status, traceability information, and recovery mechanisms if the backend is interrupted.

### 4.2. Limitations and Mitigations

| Limitation / risk | Mitigation |
| --- | --- |
| Tasks may run more than once or fail partway through. | Use idempotency keys, atomic job claims, leases, and bounded retries. |
| A background result may become stale if inputs change. | Attach the correct DesignVersion/revision and validate before publication. |
| Long-running jobs may compete with HTTP requests for resources. | Limit concurrency, monitor queue length, and separate the processor if needed. |
| Users must wait for background results. | Display job status, report errors, and support retries according to permissions. |

## 5. Decision Validation Conditions

- [ ] Agree on the synchronous/asynchronous classification and required job APIs.
- [ ] Test job creation, durable persistence, and processing after a backend restart.
- [ ] Test retries, duplicate processing, and expired leases; verify that no duplicate data is created.
- [ ] Test design-version changes while a job is running and enforce permissions for viewing results.
- [ ] Test AI and PDF failures and measure response times against the NFRs.
- [ ] Hoàng Gia Bảo reviews and approves the ADR and changes its status to Accepted.

