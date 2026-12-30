# Mr Move Facebook updates (preview-only setup)

The homepage displays the newest three published posts when connected. The updates page displays up to twelve. No fabricated posts or reviews are included. Before configuration, the homepage displays genuine existing job photographs.

1. With the business page administrator, create or select a Meta developer app with appropriate Pages API access. Start with `pages_show_list` to select the page, and `pages_read_engagement` to read published page content. Meta may require app review or additional approved access depending on app mode and account configuration. Do not grant publishing permissions for this feature.
2. Obtain the Page ID and a Page access token authorised for that Page. Test read access to the Graph API `/{page-id}/published_posts` edge. See https://developers.facebook.com/docs/graph-api/reference/page/published_posts/ and https://developers.facebook.com/docs/pages-api.
3. In the Vercel **Preview** environment for this branch, configure:
   - `FACEBOOK_PAGE_ID`: numeric business Page ID
   - `FACEBOOK_PAGE_ACCESS_TOKEN`: Page token (sensitive; never commit, paste into a public chat or expose to frontend)
   - `FACEBOOK_GRAPH_VERSION`: supported API version, default v27.0
4. Redeploy the preview. Check GET `/api/facebook-updates` and that the three most recent posts appear with their date, photo where present and official permalink. The homepage only exposes the archive after successful data retrieval.
5. The endpoint caches successful data at Vercel for 15 minutes, with a stale-while-revalidate window. A refresh occurs as visitors load the page. Failed API access falls back to existing job photographs. No post or messaging permissions are used; no Facebook comments, messages, group posts or user inbox contents are retrieved. Reels are not included by this endpoint.
6. Only after approval of the preview should production variables be configured and the branch merged. Plan for token expiration or revocation; reauthorise in Meta if necessary.

Google review integration is not configured. The site currently links out to Google search results rather than displaying unverified review content. A verified Google Business Profile integration requires separate authorised account/API access.
