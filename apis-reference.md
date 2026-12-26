# External APIs Reference (Minimal)

## 1. Gmail API
- Need: list unread/unprocessed messages with PDF attachments + download attachment bytes.
- Auth: OAuth 2.0 (or Workspace service delegation if admin allows) — VERIFY client org policy and Google OAuth app verification status (testing vs production token expiry).
- Scope needed: `gmail.readonly` (prefer read-only until write/label behavior is required).
- Pagination & limits: check official docs for exact `messages.list` quota and `429` / backoff rules -> VERIFY.

## 2. Google Sheets API v4
- Need: read header row + append new invoice rows + check existing invoice IDs (for dedupe).
- Auth: Service Account shared ONLY with the specific target spreadsheet (safer for server jobs than broad user OAuth).
- Constraint: NEVER test on live master sheet; create a disposable copy spreadsheet first.
- Limits: check official per-minute read/write quotas -> VERIFY.

## 3. Slack Incoming Webhook (or Bot `chat.postMessage`)
- Auth: Webhook URL stored in `process.env.SLACK_WEBHOOK_URL` (never hardcoded).
- Behavior: POST JSON `{ "text": "..." }`; handle non-2xx and HTTP `429` (`Retry-After` header) -> VERIFY exact current limits in Slack docs.

## 4. PDF Parsing (Unknown — must test live)
- Digital text PDFs: lightweight text extractor candidate.
- 2 scanned PDFs: plain text extraction will likely return empty text -> test OCR or vision model ONLY against real sample files before locking architecture.
