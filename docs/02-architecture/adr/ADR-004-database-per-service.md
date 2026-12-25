# ADR-004 – Database per Service Strategy

| Information         | Content                        |
| ------------------- | ------------------------------ |
| Project             | RASora                         |
| Date                | 22/12/2026                     |
| Author              | Văn Ngọc Phương                |
| Proposed approver   | Hoàng Gia Bảo – Project Leader |
| Status              | Proposed – Awaiting team approval |

## 1. Context

RASora manages several closely related data groups, including users, projects, aquaculture parameters, RAS calculation results, equipment, 2D/3D layouts, BOQs (Bill of Quantities), design versions, and proposals.

The system must ensure that each data group has a clear owner, avoiding multiple modules updating the same data under different rules. In particular, when design parameters change, related calculation results, equipment, layouts, and BOQs must be checked for consistency against the design version.

ADR-001 and the Technology Stack Document propose a NestJS Modular Monolith using PostgreSQL for relational business data and MongoDB for flexible data. For a two-member team working over 14 weeks, deploying a separate database server for each service from the start of the MVP would increase integration and operational effort.

## 2. Decision

Apply the principle of **Database per Service based on logical data ownership boundaries (Database Ownership per Module)** during the MVP.

- Keep the backend as a Modular Monolith, organized into business modules and deployed together.
- Use one PostgreSQL instance for business modules, with tables or schemas grouped by responsibility.
- Use MongoDB for flexible metadata and activity records assigned to it in the Data Design.
- Each module is responsible for reading, writing, validating, and maintaining data within its scope. Other modules must use its published interface/service and must not directly update its tables or collections.
- A separate physical database for each module is not required for the MVP. If modules become independent services in the future, consider separate databases and update the relevant ADR.

This approach preserves the data ownership principle of Database per Service but does not amount to a full microservices implementation with independent databases.

### 2.1. Data Ownership Allocation

The following is a proposed allocation by business domain, not a list of deployed services or an official schema specification.

| Business module                  | Owned data                                                                                                             | Database/storage                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Identity & Access                  | Users, Google account links, roles, and login sessions.                                                                | PostgreSQL                                                                          |
| Project & Collaboration            | Projects, members, task assignments, parameters, and project status.                                                   | PostgreSQL                                                                          |
| Reference Data & Equipment Catalog | Cultured species, reference parameters, equipment specifications, and design templates.                               | PostgreSQL                                                                          |
| Engineering Calculation            | Input data, results, units, assumptions, and formula versions.                                                        | PostgreSQL                                                                          |
| Design Workspace & Versioning      | Design versions, layout configuration, equipment locations, connections, and model references.                        | PostgreSQL; flexible metadata without business authority may use MongoDB if needed. |
| BOQ & Cost Estimation              | Equipment lists, quantities, reference unit prices, total estimates, and comparison alternatives.                     | PostgreSQL                                                                          |
| Verification & Review              | Rule-check results, design issues, feedback, review status, and proposal references.                                   | PostgreSQL                                                                          |
| Activity & Metadata                | Supporting activity records and metadata for tracking and lookup.                                                       | MongoDB                                                                             |
| File Storage                       | 3D model files, documents, and exported proposals; identity and access metadata managed by the business module.         | Docker volume or object storage (TBD); references in PostgreSQL.                   |

Data that determines access permissions, approval status, and business-critical design history must reside in PostgreSQL. Supporting MongoDB records do not replace this data.

### 2.2. High-Level Data Model

```mermaid
flowchart TD
    C[Web / Mobile] --> A[NestJS Modular Monolith]
    A --> I[Identity and Access]
    A --> P[Project and Collaboration]
    A --> E[Calculation and Catalog]
    A --> D[Design and Versioning]
    A --> B[BOQ and Review]
    A --> M[Activity and Metadata]
    I --> PG[(PostgreSQL)]
    P --> PG
    E --> PG
    D --> PG
    B --> PG
    M --> MG[(MongoDB)]
    D --> F[(File Storage)]
    B --> F
```

### 2.3. Access and Consistency Rules

- Each entity has one authoritative data source. Do not maintain two independently updatable copies in PostgreSQL and MongoDB.
- A module directly accesses its own data through its repository/data-access layer only. Cross-module read reports must use an agreed view, read model, or query without bypassing access controls.
- Data Design must identify table/collection ownership, primary keys, foreign keys, indexes, constraints, measurement units, and retention policies. Use foreign-key relationships among PostgreSQL table groups where appropriate to ensure integrity.
- When an operation must atomically update multiple PostgreSQL data groups, an application service coordinates a transaction across the participating modules. A transaction failure must roll back all related writes.
- Each calculation result, equipment layout, BOQ, and proposal must reference the correct DesignVersion or input revision. When inputs change, mark dependent results as no longer current for the version being edited; do not overwrite published history.
- Supporting records in MongoDB or file storage do not participate directly in PostgreSQL transactions. For reliable processing, use PostgreSQL jobs/outbox and retry/idempotency mechanisms per ADR-005.
- If a file is written successfully but metadata persistence fails, provide a mechanism to remove orphaned files. Do not publish a proposal or asset as ready until its file has been stored and verified.
- Perform backups, migrations, restores, and environment separation per ADR-003. Do not expose databases directly to the Internet; apply least privilege to connection accounts and keep secrets outside the repository.

### 2.4. Implementation Scope

The ORM/ODM, physical schema/collection names, partitioning strategy, storage infrastructure, and retention settings have not been finalized. Confirm these details in Data Design, Tech Stack, and actual tests. If the repository already separates physical services, review ADR-001/003 before applying this approach.

## 3. Rationale

| Approach                                                                                           | Advantages                                                                       | Limitations                                                                            |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Shared database without ownership boundaries                                                       | Easy to set up and query initially.                                             | Tight module coupling; data changes can occur outside the responsible module.         |
| One PostgreSQL database with logical ownership by module; MongoDB for supporting data (proposed)    | Preserves business consistency, separates responsibilities, and suits a Modular Monolith. | Requires discipline around module boundaries; lacks microservice-level physical isolation. |
| Separate physical database for each microservice                                                   | Independent storage, operations, and scaling per service.                       | Increases connections, operational cost, distributed consistency handling, and integration testing. |

The proposed approach suits the MVP scale because RAS design data has many relationships requiring consistent handling. Defining ownership clearly from the outset reduces coupling and enables service separation later if needed.

## 4. Consequences

### 4.1. Benefits

- Each data group has a clear owner, reducing duplication and incorrect updates.
- Easier to verify consistency among calculation results, layouts, BOQs, and DesignVersions.
- Fewer databases to manage than with independently deployed microservices.
- The team can implement each business domain as a module and expand as needed.

### 4.2. Limitations and Mitigations

| Limitation / risk                                                      | Mitigation                                                                      |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Shared PostgreSQL may become a bottleneck or common point of failure.  | Measure load, optimize queries and indexes, configure backups, and test recovery. |
| A module may bypass ownership boundaries through direct queries.        | Review source code, define repositories and interfaces clearly, and restrict DB privileges where feasible. |
| Supporting PostgreSQL–MongoDB data may be delayed or fail to synchronize. | Use durable jobs, bounded retries, idempotency keys, and reconciliation.       |
| A file or design result may not match the input version.                | Check the revision before saving/publishing results and maintain version traceability. |

## 5. Decision Validation Conditions

- [ ] Agree on the data ownership model with ADR-001 and the actual backend structure.
- [ ] Identify the owning module for each data group in Data Design.
- [ ] Test transaction rollback and prevent writes to the wrong design version.
- [ ] Test metadata-save failures, file-save failures, and supporting-data recovery mechanisms.
- [ ] Confirm database permissions, migrations, and backup/restore.
- [ ] Hoàng Gia Bảo reviews and approves the ADR and changes its status to Accepted.
