# RASora – Event/Message Contract Skeleton

| Information         | Content                        |
| ------------------- | ------------------------------ |
| Project             | RASora                         |
| Date created        | 22/12/2026                     |
| Author              | Văn Ngọc Phương                |
| Planned reviewer    | Hoàng Gia Bảo – Project Leader |
| Status              | Proposed – Awaiting review     |

## 1. Purpose and Scope

This document lists the main topics, events/jobs, and message structures used for asynchronous communication in RASora. This is a skeleton based on ADR-005, not a requirement to implement a message broker in Sprint 0.

The MVP uses a NestJS Modular Monolith backend, PostgreSQL jobs/outbox, and a background processor. Topics in this document are logical message-routing names, not Kafka topics, RabbitMQ queues, or actual infrastructure configuration. Operations that require immediate confirmation continue to use the REST API or synchronous module calls.

The JSON contract can be checked with a validation tool: [Event Message JSON Schema](event-message-schemas.json).

## 2. Main Topics and Event Types

Topic convention: `rasora.<domain>.<action>.v1`. An EVENT message records something that has happened; a COMMAND asks a processor to perform a task. The module names and boundaries below are proposals based on ADR-004/005 and are not claims about what has been implemented.

| Topic                                     | Message type / kind                   | Producer                             | Consumer / Handler                | Purpose                                                        |
| ----------------------------------------- | ------------------------------------- | ------------------------------------ | --------------------------------- | -------------------------------------------------------------- |
| `rasora.design.inputs.updated.v1`         | DesignInputsUpdated / EVENT           | Project & Design module              | Calculation, Verification, BOQ    | Notify consumers of input changes and identify results to recheck. |
| `rasora.verification.requested.v1`        | DesignVerificationRequested / COMMAND | Design / Verification module         | Verification Background Processor | Run rule-based checks for a specific revision.                 |
| `rasora.ai.explanation.requested.v1`      | AiExplanationRequested / COMMAND      | Verification module                  | AI Integration Processor          | Explain a saved rule-based result.                              |
| `rasora.proposal.generation.requested.v1` | ProposalGenerationRequested / COMMAND | Proposal / Review module             | Document Generation Processor     | Generate a PDF proposal from the exact design version.         |
| `rasora.activity.recorded.v1`             | ActivityRecorded / EVENT              | Business module that generated activity | Activity & Metadata module     | Synchronize a supplementary activity record.                   |

When inputs change, calculation/BOQ results must be marked stale synchronously within the business transaction; the DesignInputsUpdated event is only for supplementary post-commit processing. Required business audits and approval decisions must not be handled solely as supplementary events.

## 3. Common Message Envelope

| Field           | Data type          | Required    | Meaning                                                                                              |
| --------------- | ------------------ | ----------- | ---------------------------------------------------------------------------------------------------- |
| messageId       | string             | Yes         | Unique message ID; keep it unchanged when processing the message again.                              |
| messageType     | string             | Yes         | Registered event or command name.                                                                    |
| kind            | string enum        | Yes         | EVENT or COMMAND.                                                                                    |
| topic           | string             | Yes         | Logical topic corresponding to messageType/kind.                                                     |
| schemaVersion   | integer            | Yes         | Schema version; baseline is 1.                                                                       |
| createdAt       | string (date-time) | Yes         | Message creation time, recorded in UTC.                                                              |
| correlationId   | string             | Yes         | ID for tracing the related request/event/job flow.                                                   |
| idempotencyKey  | string             | Yes         | Key used to identify duplicate processing under the producer/consumer contract.                      |
| projectId       | string             | Yes         | Project ID.                                                                                          |
| designVersionId | string             | Yes         | ID of the referenced design version.                                                                 |
| inputRevision   | string             | Yes         | Input revision identifier when the message was created. It is not assumed to be an incrementing number. |
| actorId         | string             | Yes         | ID of the actor/requester confirmed by the backend (or a controlled system principal for an event). |
| jobId           | string             | COMMAND only | Persistent job ID linked to a job record in PostgreSQL.                                           |
| payload         | object             | Yes         | Data specific to messageType; prefer references over copying large amounts of data.                  |

IDs are non-empty identifier strings. Whether to use UUIDs, numbers converted to strings, or revision IDs is to be finalized in the Data Design/API Specification. Do not use an ID as proof of authentication or authorization. For COMMAND messages, actorId corresponds to requestedBy stored in the Job Store under ADR-005.

## 4. Event Schemas – Payload catalog

The envelope is shared by all 5 messages; each payload has its own schema in the attached JSON file. The fields below are required in their respective payloads.

| Message type                | Payload fields                   | Type                        | Meaning                                                                                                                       |
| --------------------------- | --------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| DesignInputsUpdated         | changedAreas                      | array of strings            | Input areas that changed, such as CULTURE, SITE, WATER_QUALITY, BUDGET, or REFERENCE_DATA. Contains no sensitive input values. |
| DesignVerificationRequested | ruleSetVersion                    | string                      | Version of the rule set used for verification.                                                                                |
| AiExplanationRequested      | verificationResultId              | string                      | Reference to the saved rule-based result for the same revision.                                                               |
| ProposalGenerationRequested | format                            | string enum (PDF)           | Format of the proposal to generate.                                                                                            |
| ActivityRecorded            | activityType, resourceId, outcome | string, string, string enum | Supplementary activity type, related resource, and SUCCESS/FAILURE outcome. The skeleton covers design-related activities only. |

Example COMMAND requesting PDF proposal generation (illustrative data):

```json
{
  "messageId": "msg-1004",
  "messageType": "ProposalGenerationRequested",
  "kind": "COMMAND",
  "topic": "rasora.proposal.generation.requested.v1",
  "schemaVersion": 1,
  "createdAt": "2026-12-22T09:00:00Z",
  "correlationId": "req-1001",
  "idempotencyKey": "proposal:job-2004",
  "projectId": "project-001",
  "designVersionId": "version-003",
  "inputRevision": "rev-007",
  "actorId": "user-001",
  "jobId": "job-2004",
  "payload": {
    "format": "PDF"
  }
}
```

The JSON Schema disallows fields outside the v1 contract, checks the corresponding messageType, kind, and topic, requires jobId for COMMAND messages, and validates the payload for each message type. When implementing the validator, enable date-time format validation and enforce the UTC convention. The schema does not check access permissions or the existence and consistency of IDs in the database; those checks are the backend's responsibility.

## 5. Processing and Delivery Rules

- If a task must produce a message, the producer stores the job/outbox in the same transaction as the business change and dispatches it only after commit.
- For EVENT messages: jobId is not included in the v1 envelope; persist important events in the outbox, while supplementary activity may be processed after commit under ADR-005.
- For COMMAND messages: jobs have QUEUED, PROCESSING, SUCCEEDED, and FAILED states in the Job Store; attempts, nextAttemptAt, lease, updatedAt, resultRef, and errorCode are processing metadata, not fields of the immutable message.
- The processor claims jobs atomically and may retry them after failures. Keep messageId, jobId, and idempotencyKey unchanged when retrying the same message; retry only transient failures and cap attempts according to the approved configuration.
- The consumer checks and records idempotency within its handler; duplicate processing must not create another proposal, data, or authoritative result. A new request may have its own jobId.
- Recheck permissions, project, DesignVersion, revision, and publication conditions before execution. Do not overwrite a current result with one from an older revision.
- AI only generates an explanation of a saved rule-based result. Do not use a message to approve a design automatically or change an engineering result.
- Jobs/handlers return only the defined resultRef and errorCode; do not include tokens, passwords, OAuth secrets, PDF/model contents, or unnecessary personal data in messages.
- No global message-receipt ordering is required. Resolve conflicts by checking revision and business state.
- For a v2 contract with backward-incompatible changes, increment schemaVersion and the topic suffix; maintain the v1 consumer during the agreed transition period. Because v1 uses a strict schema, adding fields also requires evaluation and coordinated versioning before release.

## 6. Contract Validation and Completion Checklist

- [x] List the 5 topics and event/job types under ADR-005.
- [x] Define the producer, consumer, envelope, payload definitions, and version.
- [x] Create the v1 JSON Schema and an example message.
- [x] Validate the schema with a Draft 2020-12 validator (valid examples for all 5 messages; rejects incorrect topic/kind, missing jobId, invalid payload, and undeclared fields).
- [ ] Align IDs/revisions, modules, and actual API contracts with the Data Design.
- [ ] Agree on retry/timeout, idempotency storage, and background job handling.
- [ ] Have a reviewer approve the document and link the PR to Jira RAS-21.

## 7. References

- [ADR-005 – Sync/Async Messaging](../../02-architecture/adr/ADR-005-sync-async-messaging.md).
- [ADR-004 – Database per Service](../../02-architecture/adr/ADR-004-database-per-service.md).
- [ADR-006 – API Gateway & Auth](../../02-architecture/adr/ADR-006-api-gateway-auth.md).
- [Preliminary NFRs](../../02-architecture/preliminary-nfrs.md).
- [API Conventions](../api-conventions.md).
- [Event Message JSON Schema](event-message-schemas.json).

> Task RAS-21 is a stretch task in Sprint 0 and defines only a preliminary contract. It does not claim that the job store, message dispatcher, consumer, or broker has been built; those are part of a subsequent implementation task.
