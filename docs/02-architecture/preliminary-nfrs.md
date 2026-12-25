# RASora – Preliminary Non-Functional Requirements (NFRs)

| Information         | Content                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| Project             | RASora – 3D Engineering Design Platform for Recirculating Aquaculture Systems |
| Date                | 22/12/2026                                                                    |
| Author              | Văn Ngọc Phương                                                               |
| Proposed approver   | Hoàng Gia Bảo – Project Leader                                                |
| Status              | Proposed – Awaiting review                                                    |

## 1. Purpose and Scope

This document defines preliminary non-functional requirements that directly affect the RASora architecture, focusing on Performance, Security, and Availability, as described in task RAS-20.

The targets are drawn from SRS v0.3—a draft containing Use Cases UC-01 through UC-15 and Chapter 4—and are linked to the architecture ADRs. These are proposed MVP test targets, not measured results or an SLA (Service Level Agreement) commitment for a deployed system. This document does not replace Chapter 4 of the SRS. If a newer SRS version exists in the repository, its identifiers and thresholds must be reconciled before approval.

## 2. Performance

- **Engineering Calculation (NFR-05, Must):** A valid RAS calculation for the standard project must complete within 2 seconds at p95, measured over 30 runs and excluding AI.
- **3D Workspace (NFR-06, Must):** Maintain a median FPS of at least 30 while selecting, moving, rotating, and viewing a model containing 50 equipment items and 100 standard pipe segments for 60 seconds, without freezing or data loss.
- **API Response Time (NFR-07, Should):** Ordinary read/save API requests must have a p95 response time of no more than 2 seconds with 10 concurrent sessions.
- **Proposal Export (NFR-07, Should):** Generate a PDF for the standard project within 15 seconds, excluding user-side network download time. For background processing, measure from valid job acceptance until the result is ready; do not equate the time to return a jobId with completion time.
- **Load and Scalability (NFR-21, Should):** In a 10-minute test with 20 concurrent sessions, 100 simulated projects, and 10 versions per project, ordinary read API p95 must not exceed 3 seconds, no data errors may occur, and the failed-request rate excluding intentional errors must remain below 1%.

**Architectural impact:**

- Separate the calculation engine, business logic, and 3D interface; optimize PostgreSQL queries, indexes, and Three.js resources based on measurements.
- Use background processing for AI, proposal exports, and other long-running tasks per ADR-005; limit concurrency to avoid affecting the main API.
- Measure and record API and job processing times, system resource usage, and FPS in staging.

## 3. Security

- **Authentication and Session (NFR-09, Must):** Authenticate with Google per ADR-006; validate sessions/tokens at the backend and apply expiration and logout revocation using the agreed mechanism.
- **Authorization (NFR-08, Must):** Apply RBAC in combination with project and design-version permissions. All unauthorized-access and cross-project test cases must be denied; valid access cases must succeed. Customers must not be allowed to edit the BOQ or 3D design.
- **Secure Communication (NFR-09, Must):** Use HTTPS for deployed web/API traffic; protect credentials and never write passwords, tokens, or secrets to logs or the repository.
- **Input Validation (NFR-10, Must):** Validate types, ranges, required data, and file size limits on the server. Invalid data, XSS/injection, and oversized-file test cases must not corrupt data or expose information.
- **Audit Logging (NFR-13, Must):** Record permission changes, reference-data edits, version changes, approvals, and releases. Each sample event must be traceable to the actor, time, object, and outcome; only authorized users may view protected logs.
- **Data Privacy (NFR-23, Must):** Collect and share only necessary data; deny all unauthorized-access tests for personal records. Data sent to AI and included in PDF exports must contain only permitted fields. Approve the retention policy before an actual release.

**Architectural impact:**

- Use a reverse proxy, Identity & Access Module, authentication/authorization guards, and backend business-permission checks per ADR-006.
- Allow database and file-storage access only from authorized components; separate configuration and secrets by environment.
- Check access permissions in APIs, background jobs, and proposal/3D-model downloads; hiding a feature in the UI alone is insufficient.

## 4. Availability and Recoverability

- **Service Availability (NFR-20, Should):** Target at least 99% availability over a 7-day staging window for critical operations: login, project opening, version saving, and rule checking. Probe every minute; exclude previously announced maintenance.
- **Backup and Recovery (NFR-15, Must):** Propose backups every 24 hours, an RPO of no more than 24 hours, and an RTO of no more than 4 hours in the test environment. Test recovery at least once and reconcile design versions, BOQs, and stored assets.
- **Failure Recovery (NFR-14, Must):** Calculation errors, layout-save failures, network loss, or AI failures must not lose saved versions. Retrying must not create duplicate results or BOQs; failed versions must not be published.
- **External Dependency (NFR-17, Must):** AI service failures must not alter rule-based verification results or automatically approve designs. Test at least 10 representative failure cases from the SRS. An AI incident does not count as a system-wide failure while critical operations remain available.
- **Monitoring and Diagnostics (NFR-22, Must):** Test at least five simulated failure types (calculation, save, authentication, AI, and PDF). Each incident must have logs containing a correlation ID, timestamp, error type, and related component for traceability. Monitor service status and response times.

**Architectural impact:**

- Use Docker Compose, health checks, backup/restore, staging, and rollback procedures per ADR-003.
- Ensure consistent data persistence per ADR-004; use durable jobs, bounded retries, and idempotency per ADR-005.
- Multi-server high-availability infrastructure is not required for the MVP. A single VPS is a shared point of failure; measure whether it meets staging targets, prepare a backup demo, and revise the approach if it does not.

**Availability measurement:**

`Availability (%) = (Successful probes / Total scheduled probes excluding announced maintenance) × 100`

Probes must check whether critical operations can be served, not merely whether containers are running. RPO (Recovery Point Objective) is the maximum acceptable data loss measured in time; RTO (Recovery Time Objective) is the target recovery time.

## 5. Verification – Test and Acceptance Conditions

- Measurement environment: staging with simulated data; the standard project contains 50 equipment items and 100 pipe segments; the reference calculation case uses Nile tilapia per the SRS.
- Proposed target machine: 4 cores, at least 8 GB RAM, and a Chrome browser supporting WebGL2. The Test Plan must record GPU/driver, browser version, backend configuration, network, mobile device, sample count, and measurement duration.
- p95 is the 95th percentile of processing time, meaning at least approximately 95% of measured samples are at or below the corresponding threshold.
- Must and Should inherit the M/S priorities from the draft SRS. The thresholds have not been validated through actual testing; change them only after team agreement and simultaneous updates to the SRS/Test Plan.
- Other technical requirements, such as formula accuracy, version consistency, usability, compatibility, and maintainability, are specified in detail in the SRS and are not repeated in this preliminary task.

### RAS-20 Completion Checklist

- [x] Define preliminary Performance requirements.
- [x] Define preliminary Security requirements.
- [x] Define preliminary Availability requirements.
- [x] Link SRS targets and relevant architecture decisions.
- [ ] Reconcile with the latest SRS version in the repository and confirm targets with the team.
- [ ] The Project Leader reviews the document; update the status to Accepted after approval.
- [ ] Commit the document, create a pull request, and link it in Jira RAS-20.
