# Frontend security headers and CSP rollout

The app sends four baseline security headers and a **report-only** Content Security Policy. The CSP permits same-origin working assets, the configured API/Horizon/Sentry origins, browser-local images and workers needed by the app, and the specific Google Fonts endpoints. It does not permit arbitrary inline scripts. The display-preferences script is allowed by its pinned SHA-256 tested against the actual string inserted by the root layout. Update the digest with the script if it changes.

Testing: `npm test -- lib/__tests__/security-headers.test.ts`. For end-to-end validation, serve a production preview, check the response headers, then inspect DevTools for CSP reports during landing-page hydration, enabled presentation preferences, public marketplace, and sandbox/testnet Freighter connection. Do not log a user wallet address or change real funds.

The policy is not enforced and deliberately does not forward CSP reports to an external collector. Next.js injects its own dynamic hydration scripts. Expect report-only findings for those framework scripts until a tested framework nonce or hash solution is ready. Do not switch to enforcing this snapshot or bypass the findings using a global script `unsafe-inline` or an extension wildcard. Next.js per-request nonces require dynamic rendering and change caching behavior; evaluate them separately before production enforcement.

Reference: https://nextjs.org/docs/15/app/guides/content-security-policy
