# Quote form bot protection

Create a Cloudflare Turnstile **Managed** widget with allowed hostnames for the intended preview or production deployment. Set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in the relevant Vercel environment; use distinct widgets for preview and production. Keep the secret server-side. No email is sent if verification is missing, invalid or unavailable. The form retains the existing honeypot and server-side field validation.

Test valid submissions, missing/invalid tokens, expired tokens, challenge failure and mobile layout before production. Do not use Cloudflare test keys in any live email-sending environment. Review the privacy notice and Cloudflare's privacy information before release.
