# Kingdom Circuit fan show alerts

Fans choose tracked performers, a US residential ZIP and an approximate radius. The signup, email confirmation, preference editor and unsubscribe page run on one Cloudflare Worker. Subscriber records and delivery history belong in the private D1 database. The calendar repository contains public show data and application source only.

## Configuration and activation

1. In Brevo, authenticate kingdomcircuit.com, verify hello@kingdomcircuit.com, and test REPLY_TO_EMAIL, set to kingdomcircuit@gmail.com for fan replies. Configure the public organization mailing address that belongs in each message.
2. From scripts/fan-alerts, apply schema.sql to the named D1 database with Wrangler's remote D1 execute command. Deploy the Worker using wrangler.jsonc. Supply TOKEN_SECRET and ALERTS_SYNC_SECRET as independent random values, BREVO_API_KEY as a Worker secret, and MAILING_ADDRESS as private configuration. For provider suppressions, set BREVO_WEBHOOK_SECRET and configure Brevo's hard bounce, complaint and unsubscribe callbacks to the Worker's /api/alerts/provider-events with the matching bearer credential.
3. Set the matching GitHub secret ALERTS_SYNC_SECRET and repository variable FAN_ALERTS_ORIGIN to the Worker's HTTPS origin. Enable the independent fan alert workflow using FAN_ALERTS_ENABLED=true, and run its manual sync once on main. The first verified release establishes the baseline. The separate calendar workflow can continue if an alert sync fails.
4. Set Worker ENABLED=1 only after the baseline and sending configuration are ready. Before linking the signup publicly, use the owner's inbox to verify confirmation, matching, sender identity, preference changes, unsubscribe and replying directly to the Kingdom Circuit Gmail.

5. Once the owner-inbox acceptance test passes on the final endpoint, set `scripts/fan-alerts/profile-entry.json` to `enabled: true` with the verified HTTPS origin. The next calendar publication adds **Get nearby show alerts** to artist profiles with the selected artist already checked. Set it back to `false` and publish to hide the links. The default is `false` while the pilot is being set up.

The Worker limits all email attempts to 300 in a rolling 24 hours by default and reserves at most 50 of these for account links. Check the authenticated status endpoint for rejected or uncertain deliveries before any manual retry. A public show without a usable venue location is excluded from radius alerts. The geographic lookup uses U.S. Census ZIP Code Tabulation Area representative points; the selected distance is approximate.

## Tests

Use Node 22.15 or later for the SQLite test harness:

```sh
node --experimental-sqlite --test tests/*.test.mjs discovery/*.test.mjs
python3 -m unittest discover -s discovery -p 'test_*.py'
```
