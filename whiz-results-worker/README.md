# WHIZ Scholarship Result Portal
The dedicated Cloudflare Worker handles only the academy's /results and /results/* paths. The results landing page has no public lookup form. Send each family their own link privately; each is a bearer credential and should not be forwarded.

The URL fragment holds a randomly generated 256-bit credential. The browser submits it in a same-origin POST. D1 stores only a SHA-256 digest, one row per student, and rotating HMAC IP rate-limit keys. No credentials or student data belong in this repository, source archive or static assets. HTTP responses are no-store and noindex; neither the legacy roll endpoint nor any list/enumeration route is exposed.

Production bindings: private D1 DB and secret RESULT_RATE_SECRET (existing deployments may use TURNSTILE_SECRET solely as the rate HMAC secret). Production uses only the two scoped routes in the Wrangler example and no workers.dev or preview route. Use verified private source data and test all records before distribution. Do not roll back to a version with public roll-number lookup.
