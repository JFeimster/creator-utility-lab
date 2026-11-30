# Creator Utility Lab developer platform

The REST API and MCP endpoint expose the existing fifteen deterministic evaluators. They do not run AI, fetch websites or connect to revenue platforms. Inputs sent to execution endpoints are processed on the server for that request. Browser product pages continue to process locally.

## Activation

Execution fails closed until `CUL_OPERATOR_TOKEN` (at least 32 random characters), `CUL_REDIS_URL`, and `CUL_REDIS_TOKEN` are securely configured server side. Inbound webhooks additionally require `CUL_WEBHOOK_SECRET` (at least 32 random characters). Never use a `NEXT_PUBLIC_` variable or paste credentials into a browser page. The Redis endpoint must support atomic `INCR`, `EXPIRE`, and `SET ... EX ... NX` commands. Verify these before enabling execution. The beta allows 30 authenticated requests per credential per minute; signed webhook replay keys last ten minutes. No external accounts or tokens are provisioned by this PR.

Operator bearer access serves one trusted operator. Multi-user access requires scoped API keys, key rotation, tenant separation, audit policy and OAuth where clients require it. Client compatibility remains unverified until a supported client authenticates and completes discovery and invocation.

Public endpoints: `GET /api/v1/health`, `GET /api/v1/tools`, `GET /api/v1/tools/{id}`, `GET /openapi.json`, `GET /integrations.json`.

Authenticated endpoints: `POST /api/v1/tools/{id}/run`, `POST /api/mcp`. Use a bearer credential in secure client configuration. Product schemas drive validation, OpenAPI and MCP tool inputs. Unsupported fields and unknown IDs are rejected. Requests are limited to 16 KiB. Browser exports and local scenarios are separate interfaces.

For n8n, configure an HTTP Request node with POST to a tool run URL, a credential stored in n8n's credential manager, and a JSON body matching `/api/v1/tools/{id}`. Branch on HTTP status. Do not place the token in a workflow export. Make, Zapier and Pipedream have no verified connection.

Inbound webhook: `POST /api/v1/webhooks/inbound`, event `tool.run.requested` with `tool_id` and `input`. Compute `sha256=` plus hex HMAC SHA-256 of `<Unix seconds>.<exact raw body>` using `CUL_WEBHOOK_SECRET`. Send `X-CUL-Timestamp` and `X-CUL-Signature`. The timestamp window is five minutes. Signed replays are rejected with durable Redis `SET NX`. The outbound event envelope is `{id,type,created_at,tool_id,request_id,data}`, with type `tool.run.completed` or `tool.run.failed`. Delivery remains disabled. Future delivery requires destination validation, SSRF protection, signing, durable idempotency and retry storage.

No ChatGPT or other client compatibility is claimed. See the [official MCP SDK stateless HTTP guidance](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/sessions-state-scaling.md).
