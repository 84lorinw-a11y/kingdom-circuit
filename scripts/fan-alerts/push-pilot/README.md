# My Shows device notification pilot

My Shows saves a fan’s selected artists, U.S. ZIP and approximate distance on their device. Enabling alerts registers that browser’s encrypted push subscription with the pilot Worker and private D1 database. Fans can change preferences or turn alerts off from My Shows.

## Run the checks

Use Node 22.15 or later from this directory.

```sh
node --experimental-sqlite --test server.test.mjs tests/*.test.mjs
```

The mobile UI check runs with Playwright and Chromium installed. Set `CHROME_BIN` to an existing Chrome executable if appropriate.

```sh
node tests/browser.cjs
```

The test suite uses simulated devices. The phone pilot requires a separate test on a physical device.

## Prepare the Worker

Cloudflare deploys the [standalone pilot](https://kingdom-circuit-my-shows.84lorinw.workers.dev/) from `feature/opt-in-local-show-alerts`. Its Git build root is `scripts/fan-alerts/push-pilot`. Leave the build command empty and use `npx wrangler deploy` as the deploy command. Only pushes to the pilot branch deploy this Worker.

`wrangler.jsonc` defines the Worker, the static asset directory, the D1 binding `DB` and the twice-hourly catalog check. The Worker initializes independent `push_*` tables. It uses an ES256 VAPID private key from the `VAPID_PRIVATE_JWK` Worker secret when supplied. Otherwise it generates a persistent key in its private database. Retain the same key for enrolled devices.

`node build-catalog.mjs` refreshes the bundled baseline from a verified published calendar release. The first baseline populates My Shows. Scheduled checks match newly eligible public bookings after the fan’s enrollment and preference changes. The pilot processes four devices per run.

For the Cloudflare dashboard deployment, create the single-file Worker locally with `python3 build-dashboard.py /path/to/esbuild /tmp/worker.js` and configure the same D1 binding and cron trigger. The generated file includes public assets. Keep the compiled bundle out of Git.

## Physical device acceptance

1. Open the HTTPS pilot URL on the test phone and save artist and distance preferences. On iPhone, open the pilot from its Home Screen icon before enabling notifications.
2. Tap **Turn on notifications**, grant permission, and tap **Send a test notification**. A successful service response means the provider accepted the message. The page separately checks the service worker’s display receipt. Verify the banner personally on the phone and tap it to reopen the pilot.
3. Confirm that changing the artist list updates nearby shows and turning alerts off removes the private device registration.

Merging this source does not deploy a Worker, configure its schedule, enroll devices, or enable public artist links. Keep public signup disabled until the physical phone test and a scheduled catalog refresh have been verified at the intended origin.
