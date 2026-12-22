# Contributing Guidelines

## 1. Git Workflow

We follow **GitHub Flow**:

- `master` is always deployable and protected (no direct push).
- Always create a new branch from `master` for every task.
- Open a Pull Request (PR) to merge back into `master`.

## 2. Branch Naming Convention

Format: `<type>/<jira-key>-<short-kebab-description>`

**Allowed types:**

- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code restructuring without changing behavior
- `chore`: Config, build, dependencies, CI/CD
- `docs`: Documentation only

**Examples:**

- `chore/RAS-23-git-workflow`
- `feat/RAS-24-google-auth`
- `fix/RAS-30-login-timeout`

## 3. Commit Convention

We follow **Conventional Commits** with a mandatory Jira key so commits auto-link to Jira.

Format: `<type>(<optional-scope>): [<JIRA-KEY>] <short-description>`

**Rules:**

- Use imperative mood, lowercase, no trailing period (e.g., `add`, `fix`, `update`).
- Keep the subject under 72 characters.

**Examples:**

- `chore(repo): RAS-23 add contributing guide and PR template`
- `feat(auth): RAS-24 implement Google OAuth2 callback`
- `fix(api): RAS-30 handle null token in auth guard`

## 4. Pull Request & Review Process

1. Ensure your branch is up to date with `master` (`git pull --rebase origin master`).
2. Self-review your diff and verify build/tests pass locally.
3. Open a PR using the repository template and link the Jira ticket.
4. Request at least **1 approval** from a teammate.
5. Use **Squash and Merge** to keep `master` history clean, then delete the branch.
