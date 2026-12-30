# Mr Move Google reviews
The business listing was matched by its public phone (+34 635 64 77 16). Its Google Place ID is `ChIJjS-0LDKtYw0RoA-CArdoIns`. The website now links directly to the matched Google Maps listing, rather than a generic search. Do not copy or hard-code the observed rating, count or review excerpts.

The optional official Google Places UI Kit displays name, live rating and reviews on demand, retaining Google's built-in attribution and notices. This is intentionally not an automatic paid request per homepage view. No review content is downloaded to the repository, cached, re-written, or filtered.

Before enabling:
1. Confirm with the business owner that the identified Google listing is the correct profile.
2. Review Google Maps Platform pricing, the EEA terms, and the site's approved privacy policy/terms, including Google service use and associated disclosure. Configure budgets, quotas and alerts. Do not activate billing without owner approval.
3. Enable Places UI Kit and Maps JavaScript API in the approved Google Cloud project. Generate a **browser** key restricted to the approved preview host and Maps JavaScript/Places UI Kit APIs. Never use an unrestricted or server-only key. A browser key is visible to visitors by design.
4. Set `GOOGLE_MAPS_BROWSER_KEY` and `GOOGLE_REVIEWS_ENABLED=true` in the relevant Vercel Preview environment. Redeploy. Only after clicking "Show reviews here" should Google Maps load. Confirm the widget shows the right business, reviews, and attribution on phone and desktop. Confirm the direct Google link works without the widget.
5. Enable only on the approved production project/host when ready; restrict the browser key to the actual production domains.

References:
- https://developers.google.com/maps/documentation/javascript/places-ui-kit/get-started
- https://developers.google.com/maps/documentation/javascript/places-ui-kit/place-details
- https://cloud.google.com/terms/maps-platform/eea/maps-service-terms
- https://developers.google.com/maps/documentation/places/web-service/policies

Google reviews are user-submitted, not independently verified endorsements; this panel retrieves them via Google's official service, not invented testimonials.
