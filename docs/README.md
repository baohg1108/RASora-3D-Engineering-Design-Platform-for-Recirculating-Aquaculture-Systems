# Rasora Project Documentation

The `docs/` directory contains all project documentation. This file helps you:

1. Find where each document is located.
2. Understand how a LaTeX document is organized so you can edit the right place without causing conflicts.
3. Understand the version update rules when editing a document.

---

## 1. Important Notes

- Official documents are written in **LaTeX**; day-to-day working documents are written in **Markdown**.
- Each LaTeX document is **a directory** containing `main.tex`, `meta.tex`, `sections/`, and `figures/`.
- **Only edit files in `sections/`** (content) and, if you are the owner, `meta.tex` (version). Do not edit `_shared/` unless there is a separate PR.
- **Do not create copies** such as `srs_v2.tex`. **Git** preserves the history; the version label is in `meta.tex`.
- **When changing the content of an official document, you must increment its `MAJOR.MINOR.PATCH` version and record the Revision History in the same PR.**

---

## 2. Directory Map

```
docs/
├── README.md              ← this file
├── _shared/               ← shared LaTeX (layout, commands, cover, revision history)
├── _templates/            ← empty templates to copy when creating a new document
├── _build/                ← generated PDF files (DO NOT commit)
│
├── 00-governance/         ← policies, glossary, stakeholders, RACI, change requests
├── 01-requirements/       ← BRD, SRS, open questions
├── 02-architecture/       ← SAD, ADR
├── 03-database-design/    ← data design for each service
├── 04-api-specification/  ← API conventions + OpenAPI
├── 05-development/        ← dev setup, coding standards, Git workflow, DoD
├── 06-testing-qa/         ← test plans, test reports, test cases
├── 07-deployment-devops/  ← environments, CI/CD, deployment, runbooks
├── 08-user-documentation/ ← user guides
└── 09-project-management/ ← sprints, retrospectives, meetings, roadmap, risk register
```

Choose a format based on the document's role:

| Type                                      | Format                                     | Examples                                                              |
| ----------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Official document requiring review or submission | `.tex`                              | BRD, SRS, SAD, Database Design, Test Plan, Test Report, User Manual   |
| Working record that changes frequently    | `.md`                                      | ADR, meeting minutes, sprint plan, dev guide                          |
| Machine-readable data                     | `.yaml`                                    | OpenAPI                                                              |
| Diagram                                   | `.drawio` / `.mmd` source + exported `.pdf` | ERD, architecture diagram                                           |

---

## 3. What Is in a LaTeX Document?

Every `.tex` document has **the same structure**:

```
srs/
├── main.tex       ← "skeleton": combines the sections into one document
├── meta.tex       ← "information card": ID, version, status, owner, revision history
├── sections/      ← "content": one file per chapter
│   ├── 00-definitions.tex
│   ├── 01-product-overview.tex
│   ├── 02-user-requirements.tex
│   └── ...
└── figures/       ← figures: source files (.drawio) and exports (.pdf)
```

There is also a shared directory used by **all** documents: `docs/_shared/`.

### An Analogy: A Book

| Component        | Like                                                                 | Who edits it                                      |
| ---------------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| `_shared/`       | **Publisher's print template**: font, margins, cover, header/footer | Only the documentation maintainer, via a separate PR |
| `meta.tex`       | **Book information page**: title, ID, edition, author, change log    | Document Owner                                    |
| `main.tex`       | **Table of contents**: determines which chapters are included and in what order | Rarely edited                         |
| `sections/*.tex` | **Chapters**                                                         | All authors                                       |

### Why Is It Organized This Way?

| Approach                                    | Benefit                                                                                                                                       |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shared `_shared/`**                       | Change the font, margins, colors, or cover template **once**, and every document updates. No document gets a "different style."                |
| **Separate `sections/`, one file per chapter** | If two people edit different chapters, they edit different files, so there is **almost no conflict**. PR reviews are also concise because they show only the changed chapter. |
| **Separate `meta.tex`**                     | Version, status, and revision history are kept in one fixed place, so everyone knows where to find them. Chapter content is not mixed with management information. |
| **Thin `main.tex`**                          | It only declares "which template to use" and "which chapters to combine," so the document structure is clear in 30 seconds.                    |

### What `main.tex` Does

`main.tex` contains no business content. It only loads the shared configuration, loads `meta.tex`, and then lists the chapters in order. Example:

```latex
\documentclass{...}          % load the shared template from _shared (Part 2)
\IncludeLists                % generate lists of figures and tables after the contents
\input{meta}                 % load document information

\begin{document}
  % cover, Document Control, and table of contents: generated automatically from meta
  \input{sections/00-definitions}
  \input{sections/01-product-overview}
  \input{sections/02-user-requirements}
  \input{sections/03-functional-requirements}
  \input{sections/04-non-functional-requirements}
  \input{sections/05-requirement-appendix}
\end{document}
```

**Adding a chapter** = create a new file in `sections/` and add **one line** `\input{...}` to `main.tex`. **Changing the chapter order** = change the order of those lines.

### What `meta.tex` Does

It contains management information for **that specific document** (each document has an independent version). Example:

```latex
\DocID{RAS.SRS.01}
\DocTitle{Software Requirements Specification}
\DocVersion{0.1.0}
\DocStatus{Draft}              % Draft | Review | Approved
\DocOwner{...}
\DocAuthors{...}
\DocReviewer{...}
\DocApprover{...}

\AddRevision{0.1.0}{2026-12-19}{Author Name}{Initial document structure}{RAS-12}
```

From this information, the cover page, Document Control table, and Revision History are **generated automatically**. You do not need to draw the tables by hand.

---

## 4. Working with a LaTeX Document

### 4.1. I Want to Edit a Chapter

1. Create a branch following the convention, for example `docs/RAS-12-srs-auth-requirements`.
2. Open the correct file in `sections/`, such as `03-functional-requirements.tex`, and edit only that file.
3. For information that is not yet available, use the `\todo{...}` marker (red text, easy to search for with `TODO`). Do not leave it silently blank.
4. Try building the document and review the PDF.
5. **Update the version** (Section 5), then commit and open a PR.

### 4.2. I Want to Create a New Document

1. Copy the corresponding directory from `_templates/` into the correct group (for example, into `01-requirements/`).
2. Fill in `meta.tex`: Document ID, initial version `0.1.0`, status `Draft`, and owner.
3. Register the document in `00-governance/document-register.md`.

### 4.3. I Want to Insert a Figure, Table, or Code

- Put figures in that document's own `figures/` directory, named using the pattern `<document>-<description>.pdf`. Commit **both the source file** (`.drawio`, `.mmd`) **and the export** (`.pdf`) so others can edit it and build the document without installing additional tools.
- Every figure and table must have a `\caption` and `\label` for cross-referencing with `\ref{...}`; do not type numbers manually.
- Use terms according to the conventions in `00-governance/glossary.md`.

### 4.4. Build a PDF

Command format (to be formalized in Part 2):

```bash
cd docs/01-requirements/srs
latexmk -xelatex main.tex
```

- Always use **XeLaTeX** (it supports Vietnamese). Using `pdflatex` will cause font errors.
- PDF files and temporary files (`.aux`, `.log`, `.toc`, ...) **must not be committed**. They are already listed in `.gitignore`.

### 4.5. Things to Avoid

| Avoid                                                                  | Do this instead                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------- |
| Editing a file in `_shared/` just because "my document would look better" | Create a separate PR and notify the maintainer |
| Copying content from one document into another                        | Reference the original location                  |
| Creating `main_new.tex`, `srs_final.tex`, or `srs_v2.tex`              | Edit directly; Git preserves the old version     |
| Committing PDF files                                                   | Use a GitHub Release or tag to store the submitted version |
| Putting all content in `main.tex`                                      | Put it in a file under `sections/`               |
| Using English and Vietnamese interchangeably for the same concept      | Follow the glossary                               |
| Recording passwords, API keys, or real data in documents               | Do not put them in the repository                 |

---

## 5. Version Management: Team, Read This Carefully

### 5.1. Required Rules

> **Every PR that changes the content of an official document must, in that same PR:**
>
> 1. **Increment `\DocVersion`** in `meta.tex` using `MAJOR.MINOR.PATCH`.
> 2. **Add a line to the Revision History** (`\AddRevision` in `meta.tex`): version, date, author, summary, and Jira ID.
> 3. **Update `\DocStatus`** if the status changes.

Reviewers will **reject the PR** if any of the three items above is missing.

### 5.2. Which Number Should Be Incremented?

| Number                        | When to increment                                                  | Example                                                  |
| ----------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| **MAJOR** (`1.0.0` → `2.0.0`) | Major change in scope or business structure                        | Remove or add an entire feature group; change product direction |
| **MINOR** (`1.0.0` → `1.1.0`) | Add a new feature or requirement, or significant new content       | Add a new FR or chapter                                  |
| **PATCH** (`1.0.0` → `1.0.1`) | Fix typos, improve wording, or clarify **without changing requirement meaning** | Fix a typo or clarify a sentence             |

When a PR includes changes at multiple levels, increment the **highest level** and reset the lower numbers to `0`.

### 5.3. Status Lifecycle

| Status     | Typical version range        | Meaning                                |
| ---------- | ---------------------------- | -------------------------------------- |
| `Draft`    | `0.x.y`                      | In progress; content may change        |
| `Review`   | `0.x.y` or candidate `1.0.0` | Written and awaiting reviewer feedback |
| `Approved` | `1.0.0` or later             | Approved and used as the baseline      |

After `Approved`, every change must go through a PR and increment the version. Scope changes after the baseline must go through a change request (`00-governance/change-requests/`).

### 5.4. Four Types of "Version" Not to Confuse

| Concept                      | What it is                                  | Where it is                         | Example                  |
| ---------------------------- | ------------------------------------------- | ----------------------------------- | ------------------------ |
| **Document Version**         | Content label for **one document**          | `meta.tex`                          | SRS `1.2.0`               |
| **Git commit**               | Snapshot of the entire repository at a point in time | Git history                  | `a1b2c3d`                |
| **Git tag**                  | Named milestone on a commit                 | Git                                 | `v0.1.0`, baseline       |
| **Software release version** | Version of the **Rasora software**          | Root repo `CHANGELOG.md`, release tag | `v1.0.0`              |

Remember: **each document has its own version**, independent of other documents and the software version. The SRS could be at `1.3.0` while the software is only at `0.2.0`.

### 5.5. View History and Older Versions (Instead of `srs_v1.tex`)

No copy is needed; Git can answer every question:

```bash
# SRS change history
git log --oneline -- docs/01-requirements/srs/

# Who changed this line, when, and why
git blame docs/01-requirements/srs/sections/03-functional-requirements.tex

# Compare two points in time
git diff <old-commit> <new-commit> -- docs/01-requirements/srs/

# View the entire file from an older version
git show <commit-or-tag>:docs/01-requirements/srs/main.tex
```

The document's Revision History answers "which version changed what" for PDF readers. Git history answers "exactly who changed which line" for the development team. They complement each other; **neither replaces the other**.

---

## 6. Collaboration Workflow

### General Rules

1. **One branch and one PR per Jira ticket.** Use the Jira ID exactly as displayed in the branch name, for example `RAS-12` (do not add a leading zero).
2. Documentation branch: `docs/RAS-12-short-description`, created from `develop`.
3. Follow the commit convention: `docs(srs): RAS-12 add auth functional requirements`.
4. Open a PR against `develop` and assign the Document Owner as reviewer.
5. Delete the branch after merging (deletion is optional).

### Reducing Conflicts

| Situation                              | What to do                                                                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Two people edit the same document      | Each person takes **a different chapter** in `sections/`                                                          |
| You need to edit a chapter someone else is editing | Notify the group and wait for their PR to merge before starting                                      |
| Before opening a PR                    | Run `git fetch` and update your branch with the latest `develop`                                                  |
| Both changes need a version increment  | The person merging second will encounter a conflict in `meta.tex`; **keep both Revision lines and choose the new version in merge order** |

**Conflicts in `meta.tex` are normal**, because it is the only file touched by multiple PRs. To resolve them, keep **all** `\AddRevision` lines in chronological order and set `\DocVersion` to the latest version.

### PR Checklist

- [ ] Edit only the `sections/` files for the document you own (and `meta.tex`)
- [ ] Incremented `\DocVersion` correctly
- [ ] Added a Revision History line with the Jira ID
- [ ] XeLaTeX build succeeded without errors; reviewed the PDF
- [ ] No unintended `\todo{}` markers remain
- [ ] Figures have both source and exported files
- [ ] No PDF or temporary files are committed

---

## 7. Environment Setup

Full instructions for installing TeX and configuring VS Code and LaTeX Workshop are in Part 5. Summary:

- **Install:** a TeX distribution (TeX Live or MiKTeX) that includes `xelatex` and `latexmk`.
- **VS Code:** the **LaTeX Workshop** extension, configured to use the `latexmk (xelatex)` recipe.
- **Verify:** run `xelatex --version` and `latexmk -v` in the terminal.

---

## 8. Quick Reference

| I want to...                              | What to do                                                             |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| Edit a chapter                            | Edit the file in `sections/`, increment the version, record the revision |
| Add a new chapter                         | Create a file in `sections/`, add an `\input` line to `main.tex`       |
| Change the reviewer or status             | Edit `meta.tex`                                                         |
| Change the font, margins, or cover for all documents | Create a separate PR to edit `_shared/`                     |
| View an older version of a document       | `git show <commit>:<path>`                                              |
| Find out who changed a line               | `git blame`                                                             |
| Create a new document                     | Copy from `_templates/`, fill in `meta.tex`, register it in the document register |
| Record an architecture decision           | Create a new ADR file in `02-architecture/adr/`                         |
| Record a scope change after the baseline  | Create a change request in `00-governance/change-requests/`            |

---

## 9. Frequently Asked Questions

**Why not keep `srs_v1.tex`, `srs_v2.tex` for easy reference?**
Copies make the repository larger, can lead to editing the wrong old version, and do not show who changed what. Git already does this well. The version label in `meta.tex` is enough for PDF readers to know which version they are viewing.

**Should I increment the version for a typo fix?**
Yes, increment PATCH. This rule applies to every content change in an official document so the Revision History always reflects reality.

**Do meeting minutes and sprint plans need versions?**
No. They are working records (`.md`) and use Git history only.

**I need a new command or table style that `_shared/` does not have. What should I do?**
Do not define it separately in your chapter. Notify the maintainer so they can add it to `_shared/` for all documents to use.

**What should I do if the build fails?**
Read the `.log` file (look for lines starting with `!`). Common causes include a missing closing `}`, an unescaped special character (`%`, `&`, `_`, `#`, `$`), or using the wrong compiler (not XeLaTeX). If you still cannot find the cause, ask the team and include the relevant log excerpt.

## 10. Note

**For any questions about the documentation, please contact `baohg2455@gmail.com`. Thank you!**
