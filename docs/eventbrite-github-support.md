# Eventbrite discovery on GitHub

The existing direct Eventbrite HTML search returned HTTP 405 for all 532 enabled artists in the December 21, 2026 receipt. Eventbrite retired its public keyword-search API. Running the same requests on GitHub cannot make the source available.

## Installed pilot

Run **Eventbrite search pilot** in GitHub Actions. The default run prepares a 20-artist sample and tests the collector without external search requests. It uses the current roster and catalog at the run's commit, includes artists with known ticket listings as controls, and prefers Canadian controls when available.

For a live test, create a Tavily account and add its key to the repository Actions secret named `TAVILY_API_KEY`. Keep pay-as-you-go disabled during the pilot. Run the workflow with `live_search` checked. Do not put the key in source, logs, or a chat message.

The test sends at most 20 basic search requests. It does not retry errors. Rate, authorization, credit, or malformed-response failures stop the test and record which artists were not attempted. No event content, production catalog, or daily publication receipt is changed. The workflow has read-only repository permissions and does not run on a schedule.

The artifact reports new, unverified Eventbrite ticket links separately from already listed event IDs. Country variants and tracking links are deduplicated. A matching search query is not proof the named artist performs at that event. A missing search result is not cancellation evidence. Verify the artist identity, actual musical billing, future date, country, admission rules, and official source before adding a show. Review results within the 30-day artifact lifetime and preserve accepted facts in the established discovery ledger.

## Daily operation after the live test

1. Measure how many of the known ticket controls the sample rediscovers and whether proposed new links are real matches.
2. Choose a search budget that supports the intended frequency. At 532 artists, one search each per day means 15,960 requests per 30 days. Additional alias or regional queries increase that amount. Tavily currently provides 1,000 free credits per month and a basic search uses one credit. The free tier cannot support a full daily roster search.
3. Integrate the tested collector into the existing ordered GitHub discovery workflow. Keep this as one collection stage, not a competing publishing schedule. Maintain a durable per-artist attempt ledger and monthly request cap. Record incomplete and source-limited checks explicitly, without weakening the calendar's existing completeness, Canadian-show, private-event, or publication gates.
4. Use GitHub to generate the deduplicated review queue. The existing Show Adds review can verify only new leads and changes rather than repeat all searches. GitHub never treats the search results as confirmed shows automatically.

Indexed search may lag new announcements. Existing official artist/venue/organizer sources and submissions remain necessary for unindexed shows. Eventbrite API access for known event IDs or authorized organizers is a separate enhancement and does not restore general public artist search.

## References

- [Eventbrite API reference](https://www.eventbrite.com/platform/new/api#ref-op-getEventsSearch)
- [Tavily search API](https://docs.tavily.com/documentation/api-reference/endpoint/search)
- [Tavily credits and pricing](https://docs.tavily.com/documentation/api-credits)
- [Repository Actions secrets](https://github.com/84lorinw-a11y/kingdom-circuit/settings/secrets/actions)
