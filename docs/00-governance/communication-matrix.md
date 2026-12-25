# RASora - RACI & Communication Plan

| Information       | Content         |
| ----------------- | --------------- |
| Project           | RASora          |
| Updated           | 19/12/2026      |
| Prepared by       | Văn Ngọc Phương |
| Expected approver | Hoàng Gia Bảo   |
| Status            | Draft           |

## 1. Purpose

Define the responsibilities, decision-making authority, and communication methods among team members, the supervising lecturer, and stakeholders in the RASora project.

## 2. Roles & Responsibilities

| Role                                  | Full Name                      | Primary responsibilities                                                                                                                                             |
| ------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project Leader (PL)                   | Hoàng Gia Bảo                  | Owns the 14-week Scrum schedule, sets sprint priorities, coordinates deliverables across teams, tracks risks, and manages final proposal readiness.                  |
| Business Analyst (BA)                 | Văn Ngọc Phương                | Elicits user workflows, defines the engineering scope, authors URD/SRS and acceptance criteria, and aligns business rules with technical tasks.                      |
| Backend Developer (BE)                | Hoàng Gia Bảo, Văn Ngọc Phương | Builds NestJS APIs, PostgreSQL/MongoDB schemas, RBAC, the engineering calculation engine, versioning, BOQ logic, and AI verification integration.                    |
| Frontend/3D Developer (FE)            | Hoàng Gia Bảo, Văn Ngọc Phương | Develops the Next.js/TypeScript web app and interactive Three.js 2D/3D layout workspace, connecting visual components to calculations and proposals.                 |
| Mobile Developer (MB)                 | Hoàng Gia Bảo, Văn Ngọc Phương | Builds the Flutter app for head designers (tracking, task assignment, reviews), customers (summaries, layout previews, approvals), and admins (inventory, finance).  |
| Tester/QA (QA)                        | Hoàng Gia Bảo, Văn Ngọc Phương | Designs test plans and reference cases, validates calculation accuracy, 2D/3D conflict rules, API security/RBAC, and end-to-end version consistency.                 |
| Supervising Lecturer (GV)             | Nguyễn Văn Chiến               | Advises on capstone scope and academic standards, reviews technical milestones and documentation, validates engineering methodology, and guides defense preparation. |
| Customer/Business Representative (KH) | N/A                            | N/A - No actual customer or business representative is assigned.                                                                                                     |

## 3. RACI Matrix

### 3.1. Conventions

- R (Responsible): The person who directly performs the work.
- A (Accountable): The person who is ultimately answerable for the work and has the authority to approve or make decisions within the scope of internal governance.
- C (Consulted): The person who must be consulted before a decision is made.
- I (Informed): The person who must be kept informed of progress or results.
- R/A: The same role both performs the work and is ultimately accountable for it.  
  –: Not involved in the work.

Each work item has at least one R and exactly one A. The matrix below is a proposed role-based allocation of responsibilities. Since two team members share the BE, FE, MB, and QA roles, each Jira task must be assigned to one specific assignee, either Hoàng Gia Bảo or Văn Ngọc Phương. The other member collaborates or cross-checks when needed. The PL's internal approval authority does not replace the lecturer's academic assessment. As the Customer role is currently unfilled, its column is marked "–".

### 3.2. RACI Matrix

| Work Item                                                                             | PL  | BA  | BE  | FE  | MB  | QA  | GV  | KH  |
| ------------------------------------------------------------------------------------- | --- | --- | --- | --- | --- | --- | --- | --- |
| Scope & Requirements                                                                  | A   | R   | C   | C   | C   | C   | C   | –   |
| URD, SRS, and Use Cases                                                               | A   | R   | C   | C   | C   | C   | C   | –   |
| Design Infra, Database & API                                                          | A   | C   | R   | C   | C   | C   | C   | –   |
| Verify RAS formulas and technical specifications                                      | A   | R   | R   | –   | –   | C   | C   | –   |
| Develop the equipment sizing and selection module                                     | A   | C   | R   | C   | –   | C   | C   | –   |
| Develop user interface, layout 2D/3D and piping                                       | A   | C   | C   | R   | –   | C   | I   | –   |
| Develop rule checking module and AI support                                           | A   | C   | R   | R   | –   | C   | C   | –   |
| Develop the Bill of Quantities (BOQ), cost estimation, and option comparison features | A   | C   | R   | R   | –   | C   | I   | –   |
| Management of version, review and proposal documentation                              | A   | C   | R   | R   | C   | C   | I   | –   |
| Develop the mobile app (planned after version 3)                                      | A   | C   | C   | C   | R   | C   | I   | –   |
| Test and validate the developed features                                              | A   | C   | C   | C   | C   | R   | C   | –   |
| Sprint, Progress, and Scope Management                                                | R/A | R   | C   | C   | C   | I   | C   | –   |
| Code, demo & handover                                                                 | A   | R   | R   | R   | R   | R   | C   | –   |

### 3.3. Decision-making Power

| Decision                                     | Decision-maker / Approver                                                                                 | Person to consult                                                     | Person to inform                                       | Decision record                                                          |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------ |
| Scope or requirement change                  | Hoàng Gia Bảo (PL) - makes the internal decision after consulting the GV if it affects the Capstone scope | Văn Ngọc Phương (BA), Nguyễn Văn Chiến (GV)                           | Entire team; GV for scope-change results               | Jira - Change Request; updated URD/SRS                                   |
| Architecture or technology change            | Hoàng Gia Bảo (PL)                                                                                        | Văn Ngọc Phương (BE/FE/MB); GV if scope or methodology is affected    | Entire team                                            | Jira - technical decision; ADR/SAD in the Git repository                 |
| RAS formula or calculation assumption change | Hoàng Gia Bảo (PL) - after reviewing the documentation and consulting the GV                              | Văn Ngọc Phương (BA/BE/QA), Nguyễn Văn Chiến (GV)                     | Entire team                                            | Jira - technical decision; formula documents, references, and test cases |
| Sprint plan or deadline change               | Hoàng Gia Bảo (PL) - within the internal plan scope                                                       | Văn Ngọc Phương; Nguyễn Văn Chiến if a Capstone milestone is affected | Entire team; GV when an official milestone is affected | Jira - Sprint Backlog and 14-week plan                                   |
| Test result and handover approval            | Hoàng Gia Bảo (PL) - for internal confirmation; academic evaluation follows university regulations        | Văn Ngọc Phương (QA/BA), Nguyễn Văn Chiến (GV)                        | Entire team; GV receives the handover documents        | Jira - Test Report, acceptance checklist, and release/demo notes         |

## 4. Communication Plan

The plan below proposes Jira as the primary work-tracking location, Zalo chat for quick exchanges, Google Meet for online meetings, Git for source code and technical documentation, and email or a channel agreed with the supervising lecturer for reports. Channels outside Jira and meeting frequencies must be confirmed by the team before implementation.

| Activity / Information                        | Person responsible                                                  | Participants / Recipients                                       | Communication channel                                              | Frequency / Timing                             | Required Record                                                    |
| --------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------ |
| Daily Stand-up                                | Hoàng Gia Bảo (PL)                                                  | Hoàng Gia Bảo, Văn Ngọc Phương                                  | Zalo / Google Meet                                                 | Every workday, 10-15 minutes                   | Completed work, next steps, blockers, and action owner             |
| Sprint Planning                               | Hoàng Gia Bảo (PL)                                                  | Hoàng Gia Bảo, Văn Ngọc Phương                                  | Jira + Google Meet                                                 | At the start of each Sprint                    | Sprint Goal, task list, assignees, and deadlines                   |
| Sprint Review                                 | Hoàng Gia Bảo (PL)                                                  | Hoàng Gia Bảo, Văn Ngọc Phương; GV if a review is scheduled     | Google Meet / in-person meeting + Jira                             | At the end of each Sprint                      | Demo results, feedback, and items requiring adjustment             |
| Sprint Retrospective                          | Hoàng Gia Bảo (PL)                                                  | Hoàng Gia Bảo, Văn Ngọc Phương                                  | Google Meet / Zalo                                                 | At the end of each Sprint, after Sprint Review | What went well, issues to improve, and actions for the next Sprint |
| Task progress update                          | Assigned task owner                                                 | Both team members                                               | Jira                                                               | Daily and whenever status changes              | Task status, progress, notes, PR links, or evidence                |
| Lecturer report                               | Hoàng Gia Bảo (PL), Văn Ngọc Phương compiles the documents          | Nguyễn Văn Chiến (GV), entire team                              | Email / Google Meet / in-person meeting according to GV's schedule | Weekly or according to the GV's schedule       | Progress, risks, completed deliverables, and GV feedback           |
| Requirements or technical decision discussion | Văn Ngọc Phương (BA) or the task owner; PL makes the final decision | Both team members; GV when consultation is needed               | Zalo / Google Meet; conclusions recorded in Jira or Git            | When a change occurs, before implementation    | Change details, rationale, impact, decision, and owner             |
| Error, risk, or blocker notification          | Reporter                                                            | Hoàng Gia Bảo (PL), Văn Ngọc Phương; GV if escalation is needed | Zalo for immediate notification + Jira record                      | Immediately when discovered                    | Description, severity, impact, assignee, deadline, and status      |

## 5. Incident Handling Process

| Item                                               | Proposed Team Rule                                                                                                                                                                                 |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Problem or blocker reporting channel               | Create or update an issue in Jira. For a severe blocker, notify the Zalo group at the same time.                                                                                                   |
| Intake owner and person responsible for resolution | Hoàng Gia Bảo (PL) receives the issue, evaluates its priority, and assigns it to Hoàng Gia Bảo or Văn Ngọc Phương according to the scope of work. The assignee updates progress.                   |
| Normal issue response deadline                     | Within 1 working day after reporting; record the assignee and expected handling time.                                                                                                              |
| Urgent issue response deadline                     | Within 4 working hours for blockers affecting the Sprint, security vulnerabilities, or serious data loss; outside working hours, respond when the team starts work unless otherwise agreed.        |
| Authority to resolve or escalate                   | Hoàng Gia Bảo (PL) decides the internal handling approach. If the issue exceeds internal authority or affects scope, technical methodology, or Capstone milestones, consult Nguyễn Văn Chiến (GV). |
| Decision and resolution record                     | Jira issue, with PR/commit links in Git when applicable, decision documents, or related meeting minutes.                                                                                           |

Process: identify the issue -> record it in Jira -> assess severity and impact -> assign an owner -> implement and cross-check -> update the outcome and decision, then close the issue. If the issue cannot be handled by the expected deadline, inform the PL so the plan can be adjusted or the issue escalated. The deadlines above are response deadlines, not commitments to fully resolve the issue.
