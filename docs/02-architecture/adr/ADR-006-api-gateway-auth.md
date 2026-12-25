# ADR-006 – API Gateway and Authentication (API Gateway & Authentication)

| Information         | Content                        |
| ------------------- | ------------------------------ |
| Project             | RASora                         |
| Date                | 22/12/2026                     |
| Author              | Văn Ngọc Phương                |
| Proposed approver   | Hoàng Gia Bảo – Project Leader |
| Status              | Proposed – Awaiting team approval |

## 1. Context

RASora has a Next.js web application and Flutter mobile application that share a NestJS backend. The system provides project management, parameter entry, engineering calculations, 3D design, equipment management, BOQ, and proposal approval.

Project data must be protected so users can perform only operations permitted by their roles, assignments, and authorized project scope. The Proposal requires Google sign-in, session management, and authorization for the Admin, Head Designer, Designer, and Customer roles.

ADR-001 proposes a Modular Monolith; ADR-003 proposes a reverse proxy and HTTPS for deployment. Therefore, the system needs a unified API entry point and centralized authentication and authorization without requiring a separate API Gateway as in a microservices architecture.

## 2. Decision

Use a **functional API Gateway** model: a reverse proxy provides the public entry point, while the NestJS API directly handles business routing, authentication, and authorization.

- Nginx or an equivalent reverse proxy, consistent with ADR-003, terminates HTTPS and forwards requests to the web application or API.
- Next.js and Flutter use one versioned REST API following API Conventions and OpenAPI; `/api/v1` is the proposed baseline if not yet finalized.
- The Identity & Access Module is responsible for Google authentication through OpenID Connect (OIDC) over OAuth 2.0 and for managing RASora sessions.
- The API uses authentication guards and authorization guards/policies to check permissions; each business module still checks object-level access and business conditions.
- The MVP does not require Kong, AWS API Gateway, or a separate gateway microservice. If the backend is split into independent services, consider a dedicated API Gateway in a new ADR.

### 2.1. System Access Model

```mermaid
flowchart TD
    W[Web browser] -->|HTTPS| G[Reverse proxy / API entry point]
    M[Flutter mobile] -->|HTTPS| G
    G -->|Web routes| N[Next.js Web]
    G -->|API routes| A[NestJS API]
    N -->|REST API| A
    A --> I[Identity and Access Module]
    I -->|OIDC / OAuth 2.0| O[Google Identity]
    A --> P[Authentication and Authorization Guards]
    P --> S[Business Modules]
    I --> D[(PostgreSQL: Users and Sessions)]
    S --> D
```

| Component                    | Responsibility                                                                                                                               |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Reverse proxy                | Terminates TLS according to the deployment design, routes web/API traffic, applies appropriate request-size limits and rate limits, and creates/forwards trusted request IDs. |
| NestJS API                   | Orchestrates the API, validates data, handles errors, and calls business modules.                                                           |
| Identity & Access            | Verifies Google identity, maps it to an internal user, and manages sessions and account status.                                               |
| Authentication guard         | Validates credentials for protected endpoints.                                                                                              |
| Authorization guard / Policy | Checks roles and permissions for actions.                                                                                                   |
| Business module              | Checks project membership, object-level permissions, state/version, and business conditions.                                                 |

The internal path from the web application to the API must also apply appropriate authentication and authorization. Do not trust headers containing client-supplied userId/role. Do not expose the backend or database directly to the Internet, per ADR-003.

### 2.2. Authentication

Use Google OIDC for sign-in rather than asking users to provide their Google passwords to RASora.

1. The user selects Sign in with Google on web or mobile.
2. The application uses the appropriate Authorization Code flow for its client type through a trusted library/SDK, with PKCE and suitable transaction anti-forgery checks. Mobile should prefer authentication through the system browser and must not embed a WebView for sign-in.
3. The backend completes the exchange or verifies Google credentials using the selected integration mechanism. It validates the ID token signature using Google's verification keys and required claims such as issuer, audience, expiration, and nonce where applicable; validate azp if required by the flow.
4. Use the issuer and subject pair (iss, sub) as the stable Google account identifier; do not use email as the sole identity key. Account creation/linking follows RASora's user policy.
5. Load the user, account status, and role from internal data. Do not automatically grant Admin or Head Designer privileges based on Google information.
6. If the account is eligible, the backend establishes a RASora-specific authenticated session.
7. For subsequent requests, the backend checks the session and business permissions; do not use a Google ID token as the access token for the entire RASora API.
8. On logout, revoke the associated session and clear client-side credentials. If a session expires or is revoked, the user must reauthenticate or refresh the session according to the permitted policy.

### 2.3. Session and Credential Management

Use backend-managed sessions, storing their state and revocation capability in PostgreSQL under the Identity & Access Module.

| Entity              | Proposed approach                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web frontend        | Random, unpredictable session ID sent in an HttpOnly cookie, Secure in HTTPS environments, with an appropriate SameSite setting. Rotate the session ID on login; protect data-changing operations against CSRF. |
| Mobile frontend     | Short-lived bearer credential issued by RASora; store it in the operating system's secure storage. If persistent login is needed, use a revocable and rotated refresh credential. |
| Session store       | PostgreSQL stores the user identifier, expiration, revocation status, and opaque credential hash; restrict access to session data. |
| Logout / Revocation | Revoke the relevant session/refresh credential; handle disabled accounts or permission changes.                                                                                      |
| OAuth configuration | Configure Client ID and redirect URI separately per environment; use a client secret, if any, only in a server component authorized to store secrets.                                |

The proposed baseline uses server-managed opaque credentials rather than implementing a JWT mechanism. If the actual Identity Service/OpenAPI specifies JWT or another session approach, reconcile and agree on the decision, then update the ADR/API contract before implementation.

Confirm session lifetime, access/refresh credential lifetimes, storage mechanisms, and authentication libraries during detailed design. Do not put credentials in URLs, logs, or web localStorage; do not commit secrets to Git.

### 2.4. Authorization – RBAC and Project Scope

RBAC (Role-Based Access Control) defines permission groups by role. Actual access also depends on project access, assignment, state, and design version.

| Role          | Reference business scope                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Admin         | Manage users/permissions, catalog or administrative data, and reports per the SRS. Not automatically authorized to approve designs on behalf of the Head Designer. |
| Head Designer | Organize managed projects, assign work, review designs, and approve proposal releases within granted permissions.                        |
| Designer      | Perform assigned work, enter parameters, calculate, arrange equipment, prepare BOQs, and submit designs for review.                     |
| Customer      | View shared projects and proposals, provide feedback, and confirm proposals according to business state.                               |

This table describes proposed role scopes and does not replace the detailed permission matrix in the SRS.

- Deny access by default if permissions are missing or there is insufficient information to determine them.
- All design-editing, export, or approval operations must check both role and project-level authorization on the backend.
- Users must not be able to access another project by changing projectId or designVersionId in a request.
- Only intentionally public endpoints, such as login initiation, may bypass the authentication guard.
- Role changes, account lockouts, and permission revocations must be reflected in server-side checks; do not rely solely on a client-side role cache.
- AI and background processors are not authorized to approve designs on behalf of users.

### 2.5. API Gateway Security and Error Handling

- Use HTTPS, CORS with explicitly allowed origins, input validation, and appropriate request/rate limits. If cookies are used across origins, do not configure a wildcard origin together with credentials.
- Configure redirect URIs from the registered allowlist; use PKCE, state, and nonce as appropriate for the OIDC/OAuth flow. Do not use the implicit grant or pass access tokens in query strings.
- Distinguish 401 (missing or invalid credentials) from 403 (authenticated but not authorized); apply a 404 policy to resources whose existence should be concealed if required by API Conventions.
- Apply throttling to login, heavy endpoints, and file exports; set thresholds based on test results and do not promise unmeasured capacity.
- 3D model files and proposals must not be publicly accessible through guessable URLs alone. Check download permissions or issue short-lived links according to the selected storage mechanism.
- Record audit logs for business-significant permission changes, design-state changes, reviews, and approvals; do not log tokens, secrets, or unnecessary sensitive data.
- Reconcile path, request/response, error-code, and Identity endpoint contracts with [API Conventions](../../04-api-specification/api-conventions.md) and [Identity Service OpenAPI](../../04-api-specification/openapi/identity-service.openapi.yaml). Do not assume endpoints are already implemented.

## 3. Rationale

| Approach                                              | Advantages                                                                          | Limitations                                                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Expose each backend/module separately                  | Removes one routing layer.                                                          | Distributes URL, TLS, permission, and access-policy management; unsuitable for the current Modular Monolith. |
| Reverse proxy + NestJS + Google OIDC + RBAC (proposed) | Unified entry point, less additional infrastructure, and backend control of permissions and sessions. | Backend/proxy is a shared dependency; sessions and authorization must be designed carefully. |
| Dedicated API Gateway for microservices                | Supports shared routing and policies across multiple independent services.          | Adds configuration, operational, and testing effort; no clear need in the MVP baseline.           |

Using Google OIDC reduces the system's responsibility for handling passwords but does not replace internal account management, session management, or project-level access checks. The proposed approach balances security requirements with the team's implementation capacity.

## 4. Consequences

### 4.1. Benefits

- Web and mobile share an API contract and business authentication mechanism.
- The backend applies consistent access checks, simplifying review and testing.
- Reduces storage of sensitive credentials and enables session revocation.
- Can be extended to a dedicated gateway if the architecture changes.

### 4.2. Limitations and Mitigations

| Limitation / risk                                  | Mitigation                                                                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Google or an external authentication service is unavailable. | Use appropriate timeouts and clear error messages; do not bypass authentication. RASora continues to control existing session policy. |
| A session or credential is exposed.                 | Use HTTPS, secure storage, expiration, revocation, rotation, and log checks to ensure secrets are not recorded.   |
| Role-only checks allow access to the wrong project. | Check permissions by object, assignment, and state; test cross-project access.                                    |
| The reverse proxy/backend is a shared entry point.  | Configure health checks, monitor errors/latency, apply rate limits, and prepare recovery per ADR-003.            |

## 5. Decision Validation Conditions

- [ ] Reconcile the gateway and session mechanisms with the repository, actual Identity Service OpenAPI, and SRS.
- [ ] Test Google sign-in from web/mobile, tokens with incorrect audience/issuer or expiration, and invalid callback transactions.
- [ ] Test logout, session expiry, permission revocation, and disabled accounts.
- [ ] Test roles, cross-project access, changed resource IDs, and approvals in invalid states.
- [ ] Test HTTPS, CORS, cookie-related CSRF protection, rate limiting, and ensure credentials are not logged.
- [ ] Hoàng Gia Bảo reviews and approves the ADR and changes its status to Accepted.
