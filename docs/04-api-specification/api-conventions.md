# RASora - API Design and Microservices Integration Conventions

| Information         | Details                                                                                                                           |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**     | Jira `RAS-18`                                                                                                                     |
| **Status**          | `Proposed`                                                                                                                        |
| **Version**         | `1.0.0`                                                                                                                           |
| **Scope**           | Public REST API (via Kong), internal RPC (NestJS TCP), asynchronous events (RabbitMQ)                                            |
| **Technology**      | Web: Next.js + Tailwind CSS + Three.js (TS) · Mobile: Flutter · Backend: NestJS (TS) · Gateway: Kong (DB-less) · Broker: RabbitMQ |

---

## 1. Purpose and Scope

This document defines mandatory API design and inter-service communication standards for the **RASora** platform to ensure:

1. **Consistency:** Every microservice provides consistent path structures, JSON data, pagination, and error formats to the Web App and Mobile App.
2. **Hide internal architecture:** Public APIs are designed around domain resources behind the **Kong API Gateway** and do not expose each microservice's internal structure or ports.
3. **Standardize OpenAPI inputs:** This is the direct standard for writing OpenAPI 3.1 specifications (`RAS-19`) and reviewing Pull Requests starting in Sprint 1.

These conventions apply to **three communication layers**:

- **Layer 1 (External - Client ↔ Gateway):** `web-app` / `mobile-app` → `api-gateway` (Kong) → microservices over **HTTP/REST (JSON)**.
- **Layer 2 (Internal synchronous - Service ↔ Service):** Direct calls between NestJS services over **NestJS TCP (`Transport.TCP`)**.
- **Layer 3 (Internal asynchronous - Event-Driven):** Publish and consume business events through **RabbitMQ**.

---

## 2. Routing Through the Kong API Gateway

Kong runs in **DB-less mode (configured through the `kong.yml` file stored in Git)** and exposes business-domain routes under the `/api/v1/...` prefix. Clients must never call a microservice port directly or include the `-service` suffix in public URLs.

| Public path (Kong)                    | Target service (Upstream)   | Primary responsibility                                                              | Authentication mechanism      |
| :------------------------------------- | :-------------------------- | :----------------------------------------------------------------------------------- | :----------------------------- |
| `/api/v1/auth/**`                     | `identity-service`          | Sign in (Google OAuth / Email), refresh tokens, and sign out                         | Public / Refresh Cookie        |
| `/api/v1/users/**`                    | `identity-service`          | User profiles, account administration, and authorization (Admin)                    | JWT (RBAC)                      |
| `/api/v1/catalog/**`                  | `catalog-service`           | Species, equipment, unit prices, and reference parameters                           | JWT (Read: all · Write: Admin) |
| `/api/v1/projects/**`                 | `project-service`           | Projects, versions (`MAJOR.MINOR.PATCH`), inputs, 2D/3D layouts, and internal review | JWT (RBAC)                      |
| `/api/v1/calculations/**`             | `calculation-service`       | RAS engineering calculations and equipment recommendations/selections               | JWT (RBAC)                      |
| `/api/v1/verifications/**`            | `verification-service`      | Checks against predefined rules and AI-assisted explanations                       | JWT (RBAC)                      |
| `/api/v1/proposals/**`                | `proposal-service`          | BOQ, option comparisons, PDF exports, and shared-link management                    | JWT (RBAC)                      |
| `/api/v1/public/shares/**`            | `proposal-service`          | **Read-only** proposal viewer for customers via a shared link (no account required) | Share Token (`GET` only)        |
| `/api/v1/notifications/**` _(Extension)_ | `notification-service`   | In-app notification list                                                            | JWT                             |
| `/api/v1/audit-logs/**` _(Extension)_ | `audit-service`             | System audit log lookup                                                             | JWT (Admin)                     |
| `/api/v1/inventory/**` _(Extension)_  | `inventory-finance-service` | Equipment inventory lookup and basic revenue statistics                             | JWT (Admin)                     |

> **Edge security rule:** Internal paths such as `/health/live`, `/health/ready`, `/metrics`, and the `/docs` (Swagger) UI must not be exposed to the internet in production.

---

## 3. URL, HTTP Method, and Data Format Conventions

### 3.1. URI Path Rules

- **Lowercase and `kebab-case`:** `/api/v1/equipment-items`, `/api/v1/design-inputs` (do not use underscores `_` or `camelCase` in URLs).
- **Plural nouns for resource collections:** `/projects`, `/versions`, `/proposals`.
- **No trailing slash:** Use `/api/v1/projects`, not `/api/v1/projects/`.
- **At most two nested levels:**
  - Prefer `/api/v1/projects/{projectId}/versions` or flatten it to `/api/v1/versions/{versionId}/boq-items`.
  - Avoid `/api/v1/projects/{projectId}/versions/{versionId}/boq/{boqId}/items/{itemId}`.
- **Business-action endpoints (state transitions / calculations / file exports):** Use `POST` with a verb in the sub-path:
  - `POST /api/v1/versions/{versionId}/submit` (Submit for internal review)
  - `POST /api/v1/versions/{versionId}/approve-internal` (Approval by the Head Designer)
  - `POST /api/v1/versions/{versionId}/reject-internal` (Request revisions)
  - `POST /api/v1/versions/{versionId}/calculations/run` (Run the RAS calculation engine)
  - `POST /api/v1/proposals/{proposalId}/export-pdf` (Start a background PDF export job)

### 3.2. HTTP Method and Status Code Mapping

| Method      | Usage                                                               | Idempotent | Standard success code                                                                |
| :---------- | :------------------------------------------------------------------- | :--------: | :----------------------------------------------------------------------------------- |
| `GET`       | Retrieve a resource list or details                                  |    Yes     | `200 OK`                                                                             |
| `POST`      | Create a resource, perform a business action, or create a background job | No*   | `201 Created` (creation) · `200 OK` (synchronous action) · `202 Accepted` (background job) |
| `PUT`       | Replace an entire resource (for example, save a complete 3D layout) |    Yes     | `200 OK`                                                                             |
| `PATCH`     | Update selected fields (for example, rename a project or change a role) | No*    | `200 OK`                                                                             |
| `DELETE`    | Delete or soft-delete a resource                                     |    Yes     | `204 No Content`                                                                     |

_\*Important `POST` operations support duplicate-request protection through the `Idempotency-Key` header (Section 6.2)._

### 3.3. JSON Naming and Data Type Conventions

- **JSON field names:** Use **`camelCase`** consistently for all request bodies, response bodies, and query parameters (consistent with NestJS DTOs and Next.js TypeScript).
- **Identifiers (IDs):** Use **UUID v4 / UUID v7** strings (`"550e8400-e29b-41d4-a716-446655440000"`). Do not expose auto-incrementing integers through public APIs.
- **Date and time:** Use **ISO-8601 in UTC** with the `Z` suffix (`"2026-12-21T08:00:00.000Z"`). The UI layer is responsible for conversion to local time (`Asia/Ho_Chi_Minh`).
- **Enum values:** Use `UPPER_SNAKE_CASE` strings (for example, `"DRAFT"`, `"IN_REVIEW"`, `"APPROVED_INTERNAL"`, `"CLOSED"`).
- **Currency (BOQ / estimates):** Represent monetary amounts as decimal strings (or integers in the smallest currency unit) paired with an ISO-4217 currency code to avoid floating-point errors:
  ```json
  { "amount": "125000000", "currency": "VND" }
  ```
- **RAS engineering parameters:** Standardize on **SI** units (`m`, `m3`, `m3/h`, `kg/m3`, `kW`, `bar`) and specify units in the OpenAPI documentation. When a dynamic unit needs to be explicit, return an object with a `unit` field:
  ```json
  { "flowRate": { "value": 45.5, "unit": "m3/h" } }
  ```
- **`null` and empty field rules:**
  - In `PATCH`: an omitted field means _leave unchanged_; `null` means _clear that field's value_.
  - Empty lists must be returned as `[]`, never as `null`.

---

## 4. API Versioning and Deprecation Policy

- **Strategy:** Put the major version in the URI path: `/api/v1/...`.
- **Backward-compatible changes (keep `v1`):** Add an optional response/request field, a new endpoint, or an optional query filter.
- **Breaking changes (require `v2`):** Remove/rename a field, change a data type, make an optional field required, or change the pagination/error structure.
- **Deprecation:** When a new version replaces an endpoint, the old endpoint must return the RFC 8594 headers below for at least one sprint before removal:
  ```http
  Deprecation: true
  Sunset: Wed, 01 Jul 2027 00:00:00 GMT
  Link: </api/v2/proposals>; rel="successor-version"
  ```

---

## 5. Authentication, Authorization, and Accountless Access

### 5.1. Authenticated Users (`ADMIN`, `HEAD_DESIGNER`, `DESIGNER`, `CUSTOMER`)

- **JWT signing algorithm:** Use asymmetric **RS256**.
  - Only `identity-service` holds the **Private Key** to sign tokens and publishes the **Public Key** at `/.well-known/jwks.json`.
  - **Access Token:** Short-lived (`15 minutes`), sent in the HTTP header:
    ```http
    Authorization: Bearer <access_token>
    ```
  - **Refresh Token:** Valid for `7 days`, rotated on each refresh, and stored in an `HttpOnly; Secure; SameSite=Lax` cookie (`Path=/api/v1/auth/refresh`) to mitigate XSS attacks in Next.js.
- **Standard JWT payload structure:**
  ```json
  {
    "sub": "8a9f2d3c-1234-4abc-9def-0123456789ab",
    "email": "designer@rasora.vn",
    "role": "DESIGNER",
    "iat": 1797825360,
    "exp": 1797826260,
    "iss": "rasora-identity"
  }
  ```
- **Two-layer protection flow (Kong + NestJS):**
  1. **At Kong (edge layer):** Validate the JWT signature and expiration using the Public Key (RS256). Immediately reject invalid or expired tokens (`401 Unauthorized`). Kong also removes all client-supplied `X-User-*` headers to prevent identity spoofing.
  2. **At each NestJS service:** Use the shared internal `@rasora/auth` library (Guard) to read user information from the token, check role authorization (`@Roles(...)`), and verify project ownership at the business layer.

### 5.2. Customers Viewing Shared Links (No Account Required - Read Only)

For customers who only need to open a link to view a proposal (3D layout, technical summary, BOQ/PDF) and **must not be able to edit, delete, or access any other data**:

- **Share token generation:** `proposal-service` generates a cryptographically secure, URL-safe 256-bit random string and stores only its **SHA-256** hash in the database with `proposalId`, `versionId`, `expiresAt`, and `revokedAt`.
- **Access scope (`GET` ONLY):**
  - `GET /api/v1/public/shares/{shareToken}` - Retrieve proposal details, a 3D preview image/model, and the read-only BOQ.
  - `GET /api/v1/public/shares/{shareToken}/pdf` - Retrieve a short-lived PDF download URL (or return the PDF stream directly).
- **Security constraints:**
  - All `POST`, `PUT`, `PATCH`, and `DELETE` requests to `/api/v1/public/shares/**` are blocked at Kong (`405 Method Not Allowed`).
  - Use a dedicated response DTO that completely omits internal review comments, cost prices, and other project identifiers.
  - Apply a strict IP-based rate limit at Kong (`30 requests/minute`) to prevent token guessing.
  - Expired or revoked share tokens return `410 Gone`; nonexistent tokens return `404 Not Found`.

---

## 6. Standard Headers, Tracing, and Idempotency

### 6.1. Standard Header List

| Header             | Direction | Required                         | Description                                                                                         |
| :----------------- | :--------: | :-------------------------------: | :--------------------------------------------------------------------------------------------------- |
| `Content-Type`     | Send / Receive | Yes (when body is present)    | `application/json` (success) · `application/problem+json` (error) · `multipart/form-data` (file upload) |
| `Accept`           | Send      | Recommended                       | `application/json`                                                                                  |
| `Authorization`    | Send      | Protected route                    | `Bearer <accessToken>`                                                                              |
| `X-Correlation-Id` | Send / Receive | Set by Kong                    | UUID v4 for tracing logs across Kong, NestJS TCP calls, and RabbitMQ events                         |
| `Idempotency-Key`  | Send      | Recommended for important `POST`  | Client-generated UUID v4 to prevent duplicate execution (PDF export, version creation, internal approval) |
| `X-RateLimit-*`    | Receive   | Kong plugin                        | API rate-limit information (`Limit`, `Remaining`, `Reset`)                                          |

### 6.2. Idempotency Mechanism (Duplicate Execution Protection)

For `POST` operations with business effects (`export-pdf`, `submit`, `approve-internal`), the service temporarily stores the result using the `(userId, route, Idempotency-Key)` key for **24 hours**:

- Same key + same request body → return the stored result without re-executing.
- Same key + different request body → return `409 Conflict` (`COMMON_IDEMPOTENCY_CONFLICT`).

---

## 7. Response Structure, Pagination, Filtering, and Sorting

### 7.1. Single-Record Response

Wrap data in a `data` field so that `meta` can be added later without a breaking change:

```json
{
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "code": "RAS-2026-001",
    "name": "Trang trại RAS Cá Chẽm - Long An",
    "currentVersion": "1.2.0",
    "status": "IN_REVIEW",
    "isStale": false,
    "createdAt": "2026-12-01T08:00:00.000Z",
    "updatedAt": "2026-12-21T03:45:00.000Z"
  }
}
```

### 7.2. List Response and Default Pagination (Offset)

Standard query parameters:

- `page`: Page number (starts at `1`, default `1`).
- `limit`: Number of records per page (default `20`, maximum `100`; values above 100 return `422`).
- `sort`: Sort in `tenTruong:asc|desc` format, separated by commas (only allowlisted fields are permitted). Example: `?sort=updatedAt:desc,name:asc`.
- `search`: Free-text keyword search.
- Field filters: exact match (`?status=IN_REVIEW`) or multiple values (`?status=DRAFT,IN_REVIEW`).

Example: `GET /api/v1/projects?status=IN_REVIEW&page=1&limit=20&sort=updatedAt:desc`

```json
{
  "data": [
    {
      "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "code": "RAS-2026-001",
      "name": "Trang trại RAS Cá Chẽm - Long An",
      "status": "IN_REVIEW"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalItems": 48,
      "totalPages": 3,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

> _Note:_ For continuously growing, high-volume log tables (`audit-logs`, `notifications`), cursor pagination (`?cursor=<token>&limit=20`) may be used and return `meta.pagination.nextCursor`.

---

## 8. Error Handling Standard - RFC 9457 (`application/problem+json`)

All error responses from Kong or any NestJS service must comply with **RFC 9457** and use the `Content-Type: application/problem+json` header.

### 8.1. Standard Error JSON Structure

```json
{
  "type": "https://api.rasora.vn/errors/validation-failed",
  "title": "Invalid input data",
  "status": 422,
  "detail": "One or more design parameters do not meet the engineering requirements.",
  "instance": "/api/v1/versions/3fa85f64-5717-4562-b3fc-2c963f66afa6/calculations/run",
  "errorCode": "CALC_VALIDATION_FAILED",
  "correlationId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "timestamp": "2026-12-21T03:56:00.000Z",
  "errors": [
    {
      "field": "stockingDensity",
      "code": "MIN_VALUE",
      "message": "Stocking density must be greater than 0 kg/m3."
    }
  ]
}
```

### 8.2. Mandatory Rules

- **Do not expose internal information:** Never return stack traces, SQL statements, or internal hostnames in `detail` in staging/production.
- **Stable `errorCode` values:** Use uppercase `<DOMAIN>_<ERROR_NAME>` values (`AUTH_*`, `PROJECT_*`, `CALC_*`, `CATALOG_*`, `PROPOSAL_*`, `VERIFY_*`, `COMMON_*`) so the frontend can map them to the correct user-facing message.
- Include the `errors` array only for data validation errors (`400` / `422`); omit it for other errors.

### 8.3. Standard HTTP Status Code Mapping

| HTTP code                  | Default `errorCode`                                    | RASora use case                                                                               |
| :-------------------------- | :----------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| `400 Bad Request`           | `COMMON_MALFORMED_REQUEST`                             | Malformed JSON or an incorrectly formatted UUID in a path                                    |
| `401 Unauthorized`          | `AUTH_UNAUTHORIZED` / `AUTH_TOKEN_EXPIRED`             | Missing JWT, invalid signature, or expired token                                              |
| `403 Forbidden`             | `AUTH_FORBIDDEN`                                       | Authenticated user lacks the required role or project assignment                              |
| `404 Not Found`             | `COMMON_RESOURCE_NOT_FOUND`                            | Resource not found                                                                            |
| `405 Method Not Allowed`    | `COMMON_METHOD_NOT_ALLOWED`                            | `POST`/`PATCH`/`DELETE` request to the read-only `/public/shares/**` endpoint                  |
| `409 Conflict`              | `PROJECT_INVALID_STATE_TRANSITION` / `COMMON_CONFLICT` | Duplicate email/project code, invalid draft approval workflow, or concurrent-edit conflict   |
| `410 Gone`                  | `PROPOSAL_SHARE_LINK_EXPIRED`                          | Shared link has expired or been revoked                                                       |
| `422 Unprocessable Entity`  | `COMMON_VALIDATION_FAILED` / `PROPOSAL_STALE_DATA`     | Invalid input or quote export with stale Calculation–3D–BOQ data                              |
| `429 Too Many Requests`     | `COMMON_RATE_LIMIT_EXCEEDED`                           | Kong API rate limit exceeded (include the `Retry-After` header)                               |
| `500 Internal Server Error` | `COMMON_INTERNAL_ERROR`                                | Unexpected server error                                                                       |
| `503 Service Unavailable`   | `COMMON_UPSTREAM_UNAVAILABLE`                          | Internal service or external AI service is temporarily unavailable or timed out               |

---

## 9. Handling Long-Running Tasks (`202 Accepted`)

Tasks that take more than 2 seconds (quote PDF exports, complex AI analysis/explanations) must not hold the HTTP connection open while waiting synchronously:

1. **Client starts the task:** `POST /api/v1/proposals/{proposalId}/export-pdf`
2. **The system immediately returns `202 Accepted`** with a `Location` header:
   ```json
   {
     "data": {
       "jobId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
       "status": "QUEUED",
       "statusUrl": "/api/v1/proposals/jobs/7c9e6679-7425-40de-944b-e07fc1f90ae7"
     }
   }
   ```
3. **Client checks progress:** `GET /api/v1/proposals/jobs/{jobId}` (`QUEUED` → `PROCESSING` → `COMPLETED` / `FAILED`). When `COMPLETED`, the response includes a time-limited PDF download URL.

---

## 10. Inter-Service Communication

### 10.1. Internal Synchronous Communication - NestJS TCP (`Transport.TCP`)

Use for inter-service queries that need an immediate result (for example, `calculation-service` retrieving equipment parameters from `catalog-service`).

- **`MessagePattern` naming convention:** Use the lowercase object format `{ cmd: '<domain>.<entity>.<action>' }`:
  - `{ cmd: 'catalog.equipment.getByIds' }`
  - `{ cmd: 'catalog.species.getById' }`
  - `{ cmd: 'project.version.getSnapshot' }`
  - `{ cmd: 'calculation.result.getByVersion' }`
- **Standard payload (with tracing context):** Every TCP call must include `meta.correlationId`:
  ```ts
  export interface InternalRpcRequest<T> {
    meta: {
      correlationId: string;
      actorId?: string;
      actorRole?: string;
    };
    payload: T;
  }
  ```
- **Timeout:** Wrap every `ClientProxy.send(...)` call with `timeout(3000)` (3 seconds by default; up to 10 seconds for AI calls) to prevent cascading congestion.
- **Normalize errors (`RpcException`):** The target service throws a consistently structured error so the calling service can convert it to an HTTP RFC 9457 response through the Global Exception Filter:
  ```ts
  throw new RpcException({
    status: 404,
    errorCode: 'CATALOG_EQUIPMENT_NOT_FOUND',
    message: 'Equipment was not found in the catalog.',
  });
  ```
- **Encapsulation (Adapter Pattern):** Put every TCP call in a dedicated client class (for example, `CatalogRpcClient`) so that a future migration to gRPC or internal REST does not affect the business layer.

### 10.2. Asynchronous Communication - RabbitMQ

Use for decoupled workflows (updating the `stale` data flag, PDF exports, sending notifications, and writing audit logs).

- **Exchange:** Topic exchange `rasora.events` (`durable = true`).
- **Routing key format:** `<miền-phát>.<thực-thể>.<sự-kiện-quá-khứ>.v1`
- **Standard event catalog (aligned with the system diagram):**

| Event name              | Routing Key                       | Producer service       | Consumer services                                                             |
| :---------------------- | :-------------------------------- | :--------------------- | :----------------------------------------------------------------------------- |
| `InputChanged`          | `project.input.changed.v1`        | `project-service`      | `calculation-service`, `proposal-service`, `audit-service`                     |
| `LayoutSaved`           | `project.layout.saved.v1`         | `project-service`      | `verification-service`, `proposal-service`, `audit-service`                    |
| `VersionSubmitted`      | `project.version.submitted.v1`    | `project-service`      | `notification-service`, `audit-service`                                        |
| `ProposalApproved`      | `project.proposal.approved.v1`    | `project-service`      | `notification-service`, `inventory-finance-service`, `audit-service`           |
| `CalculationCompleted`  | `calculation.run.completed.v1`    | `calculation-service`  | `project-service`, `proposal-service`, `verification-service`, `audit-service` |
| `BoqUpdated`            | `proposal.boq.updated.v1`         | `proposal-service`     | `project-service`, `audit-service`                                             |
| `ProposalExported`      | `proposal.pdf.exported.v1`        | `proposal-service`     | `notification-service`, `audit-service`                                        |
| `VerificationCompleted` | `verification.check.completed.v1` | `verification-service` | `project-service`, `audit-service`                                             |

- **Standard event envelope:**
  ```json
  {
    "eventId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "eventType": "CalculationCompleted",
    "eventVersion": 1,
    "occurredAt": "2026-12-21T03:56:00.000Z",
    "producer": "calculation-service",
    "correlationId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "data": {
      "projectId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "versionId": "2c963f66-afa6-4562-b3fc-3fa85f645717",
      "calculationId": "a1b2c3d4-0000-4000-8000-112233445566"
    }
  }
  ```
- **Reliability rules:**
  - **Duplicate processing protection (Idempotent Consumer):** Each consumer service must check whether it has already processed the `eventId`.
  - **Dead Letter Queue:** Retry up to 3 times with exponential backoff, then route the message to `<tên-queue>.dlq` for inspection.

---
