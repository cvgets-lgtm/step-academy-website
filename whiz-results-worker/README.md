# WHIZ Scholarship Result Portal
Dedicated Cloudflare Worker for `https://stepacademythokar.pk/results/`. It does not serve or modify the academy homepage.

Required: private D1 binding `DB` with `schema.sql` and the verified scholarship rows, a managed Turnstile widget for `stepacademythokar.pk`, public binding `TURNSTILE_SITE_KEY`, encrypted secret `TURNSTILE_SECRET`. Do not commit result data, a generated seed, or secret files. The portal submits a same-origin POST, validates a single-use Turnstile token and limits lookup attempts before querying one matching roll. The real records must never be used on test deployments.

Build with the Wrangler text rule for `src/result.html`. Use routes only for `stepacademythokar.pk/results` and `stepacademythokar.pk/results/*`; do not enable a public workers.dev endpoint. Rollback: remove only these two routes or roll back the dedicated Worker.
