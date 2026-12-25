# ADR-001 – Language and Framework Selection (Language & Framework)

| Information | Content |
| --- | --- |
| Project | RASora – 3D infrastructure design and layout system for recirculating aquaculture systems |
| Date | 20/12/2026 |
| Author | Văn Ngọc Phương |
| Proposed approver | Hoàng Gia Bảo – Project Leader |
| Status | Proposed – Awaiting team approval |

## 1. Context

RASora must integrate workflows for entering aquaculture parameters, RAS engineering calculations, equipment selection, 2D/3D layout, BOQ (Bill of Quantities) calculation, design verification, version management, and proposal review. The system consists of a web application for design work, a mobile application for management and review workflows, and a shared backend.

The team has two members and a 14-week delivery plan. The technologies must support clear business logic, 3D visualization, formula testing, and data consistency across applications. The selections must align with the technologies specified in the Capstone Project Proposal.

## 2. Decision

The following technology stack is proposed:

| Component | Selected technology | Scope |
| --- | --- | --- |
| Web frontend | Next.js, TypeScript | Project management, parameter entry, calculation display, alternative comparison, and proposal viewing. |
| Web interface | Tailwind CSS | Build a consistent interface and reusable visual components. |
| 2D/3D design | Three.js | Arrange equipment, interact with models, and display pipes and spatial relationships. |
| Backend | NestJS, TypeScript | Authentication, RBAC, project management, RAS calculation engine, catalog, BOQ, versioning, review, and AI integration. |
| Mobile | Flutter, Dart | Track projects, assign work, preview designs, provide feedback, and approve proposals according to user permissions; administrative functions follow the SRS scope. |
| Relational data | PostgreSQL | Projects, parameters, calculation results, equipment, BOQs, versions, access permissions, and financial data requiring consistency. |
| Flexible data | MongoDB | Flexible metadata and activity records explicitly identified in the data design. |
| Communication | REST API, JSON | Communication between web, mobile, and backend; consider gRPC only when a specific need arises. |
| AI | AI service accessed through the backend | Explain rule-check results and assist designers; do not replace formulas or approve designs automatically. |

### 2.1. Technical Organization Principles

- The proposed backend is a modular monolith: one shared NestJS application with clearly separated business modules. Splitting into microservices is not required for the MVP.
- Separate the calculation engine and rule checker from the interface and data-access layers so they can be tested independently.
- Calculation results must record input parameters, units, assumptions, and model/formula versions; BOQ and layout data must link to the correct design version.
- The backend is authoritative for permission, business-state, and data-validity checks. The frontend is not the source of authoritative engineering results.
- PostgreSQL is the primary source for business data. MongoDB stores only clearly assigned flexible-data groups; do not maintain two independently updated sources of business data.
- The team will agree on specific runtime, framework, and library versions, record them in project configuration, and lock dependencies before development.

## 3. Rationale

| Decision | Rationale |
| --- | --- |
| Next.js + TypeScript instead of a JavaScript-only web application | Supports page- and component-based interfaces; types help detect some data-contract errors early. The language is consistent with the backend. |
| NestJS instead of a less structured backend such as standalone Express | Organizes modules, controllers, and services clearly, supporting multiple business domains and testing. |
| Three.js instead of static drawings alone | Users need to interact directly with the layout, equipment, and 3D models; static drawings do not fully support the interactive design workflow. |
| Flutter instead of two separate native applications | Reduces the need to maintain two independent mobile codebases. Suitable for a small team and the tracking/review requirements. |
| PostgreSQL combined with MongoDB instead of MongoDB for all data | Project, equipment, and BOQ workflows have many relationships and require consistency constraints; flexible metadata can be separated where appropriate. |
| REST + modular monolith instead of microservices/gRPC from the outset | Reduces operations and integration costs during the Capstone while retaining module boundaries for possible future architectural changes. |

## 4. Consequences

### 4.1. Benefits

- Sharing TypeScript between the web application and backend makes collaboration, type alignment, and maintenance easier.
- Separating the calculation engine, rules, and interface makes it easier to test against reference calculations.
- Three.js supports clear visualization of RAS alternatives; Flutter supports mobile workflows without building two separate applications.
- The modular structure helps a small team divide work and develop by Sprint.

### 4.2. Limitations and Mitigations

| Limitation / risk | Mitigation |
| --- | --- |
| 3D performance depends on model complexity and device capabilities. | Limit the demo model set and measure performance against the reference project per the NFRs. |
| Operating two database systems increases operational effort. | Define ownership for each data group; do not duplicate business data across the two databases. |
| Frameworks and type checking alone do not guarantee formula correctness. | Check units, record assumptions, define reference calculations, and test error margins. |
| AI may provide inaccurate explanations or be unavailable. | Present AI as an assistive feature; keep rule-check results independent and require review by an authorized person. |
| Flutter, Three.js, and additional technologies require learning time. | Build prototypes early and prioritize Must features in the SRS. |

## 5. Decision Validation Conditions

- [ ] The team agrees that the stack aligns with the Proposal and SRS.
- [ ] Confirm the runtime, framework/library versions, and dependency management approach.
- [ ] Test the web application with NestJS and PostgreSQL; verify MongoDB connectivity for its assigned data group.
- [ ] Test rendering a 3D model and calling a sample API from mobile.
- [ ] Hoàng Gia Bảo approves the ADR and changes its status to Accepted.


