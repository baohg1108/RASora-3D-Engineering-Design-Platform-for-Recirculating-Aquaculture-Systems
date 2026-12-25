# RASora - OpenAPI Specifications (API Contracts)

This directory stores **OpenAPI 3.1.0** API contract files for each microservice in the **RASora** system. All specifications here must follow the conventions in `docs/architecture/api-conventions.md` (`RAS-18`).

## 1. Existing Specifications

| Service                | Specification file                                                 |       Status           | Jira ticket |
| :--------------------- | :----------------------------------------------------------------- | :--------------------: | :---------: |
| `identity-service`     | [`identity-service.openapi.yaml`](./identity-service.openapi.yaml) | Skeleton               |  `RAS-19`   |
| `catalog-service`      | _(In progress)_                                                     |        Planned         |      -      |
| `project-service`      | _(In progress)_                                                     |        Planned         |      -      |
| `calculation-service`  | _(In progress)_                                                     |        Planned         |      -      |
| `verification-service` | _(In progress)_                                                     |        Planned         |      -      |
| `proposal-service`     | _(In progress)_                                                     |        Planned         |      -      |

## 2. Viewing the API Documentation

Choose one of the following three ways to open the Swagger UI:

- **Option 1 - Online Swagger Editor (fastest):**
  Visit [editor.swagger.io](https://editor.swagger.io/), paste the contents of the `.openapi.yaml` file into the left panel to view the UI and check for syntax errors immediately.
- **Option 2 - View in VS Code:**
  Install the **OpenAPI (Swagger) Editor** extension (`42crunch.vscode-openapi`), open the `.openapi.yaml` file, and press `Shift + Alt + P` to preview it.
- **Option 3 - Run Swagger UI locally with Docker:**
  ```bash
  docker run -p 8081:8080 \
    -e SWAGGER_JSON=/spec/identity-service.openapi.yaml \
    -v $(pwd)/docs/openapi:/spec \
    swaggerapi/swagger-ui
  ```
  Then open `http://localhost:8081` in a browser.

## 3. Validation (Linting)

Before creating a Pull Request, run **Spectral** to ensure that the specification has no syntax errors or invalid `$ref` references:

```bash
npx @stoplight/spectral-cli lint docs/openapi/*.openapi.yaml
```

## 4. Adding a Specification for a New Microservice

1. Create a file using this naming convention: `docs/openapi/<tên-service>.openapi.yaml`.
2. Reuse the standard components from `identity-service.openapi.yaml`:
   - `BearerAuth` trong `components/securitySchemes`.
   - `ProblemDetails` (RFC 9457 error format) and `PaginationMeta` in `components/schemas`.
   - The `X-Correlation-Id` and `Idempotency-Key` tracing headers in `components/parameters`.
3. Ensure compliance with the conventions in `RAS-18`:
   - Use plural `kebab-case` paths (for example, `/api/v1/projects`).
   - Use `camelCase` JSON field names and ISO-8601 UTC timestamps (`Z`).
   - Include all required `operationId`, `tags`, `example`, and error codes (`400`, `401`, `403`, `404`, `422`).
4. Update the list in Section 1 of this `README.md` and create a PR for Frontend/Mobile review.
