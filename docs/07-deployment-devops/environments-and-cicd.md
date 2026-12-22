# Environments & CI/CD Outline

## 1. Environments

To keep operations lightweight for the MVP phase, the project uses **2 main environments** (`staging` is intentionally omitted and can be added later if needed):

| Environment             | Branch                                 | Purpose                                                     | Database & Config                                     |
| :---------------------- | :------------------------------------- | :---------------------------------------------------------- | :---------------------------------------------------- |
| **Development (`dev`)** | `develop` (and local feature branches) | Local development, feature integration, and manual testing. | Local DB (Docker / XAMPP) via `.env` (not committed). |
| **Production (`prod`)** | `main`                                 | Live environment for end-users / demo.                      | Managed/Cloud DB via GitHub Secrets / Host Env Vars.  |

---

## 2. CI/CD Pipeline Overview

- **Tool:** GitHub Actions
- **Runtime:** Node.js 22 (`ubuntu-latest`)

### A. Continuous Integration (CI)

- **Triggers:**
  - `pull_request` targeting `main` or `develop`
  - `push` to `main` or `develop`
- **Pipeline Steps:**
  1. **Checkout & Setup:** Checkout source code, setup Node.js 22 with `npm` cache.
  2. **Install:** Run `npm ci` for clean, reproducible dependencies.
  3. **Format & Lint:** Run `npm run format:check` and `npm run lint` to enforce code style.
  4. **Test:** Run `npm test` (unit/integration tests — _to be enabled once test suite is initialized_).
  5. **Build:** Run `npm run build` to verify compilation passes without errors.

### B. Continuous Deployment (CD) — _Planned_

- **Trigger:** Successful CI run on merge to `main` (or manual dispatch / release tag).
- **Pipeline Steps:**
  1. Build production Docker image / bundle.
  2. Push image to container registry (e.g., GitHub Container Registry / Docker Hub) or deploy directly to hosting provider.
  3. Restart services & run basic health-check (`/health`).
