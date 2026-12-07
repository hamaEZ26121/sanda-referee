# Serverless version (free, never sleeps, no server to pay for)

The page is a plain static file. Live syncing between judges, recorder, chief and display
goes through a free Firebase Realtime Database. Nothing has to be "running" anywhere,
so nothing can go to sleep, and there is no monthly fee on the free (Spark) plan.

## One-time setup (about 10 minutes)
1. Go to https://console.firebase.google.com and create a project (Analytics not needed).
2. Build > **Realtime Database** > Create database. Pick the region closest to you. Start in locked mode.
3. Open the **Rules** tab, paste the content of `database.rules.json`, press **Publish**.
4. On the **Data** tab copy the database address at the top, like
   `https://my-project-default-rtdb.europe-west1.firebasedatabase.app`
5. Open `public/config.js` and paste it between the quotes:
   `window.SANDA_DB = "https://my-project-default-rtdb.europe-west1.firebasedatabase.app";`
6. Put the `public` folder online (any ONE of these, all free, all give a permanent link):
   - **Firebase Hosting:** `npm i -g firebase-tools`, `firebase login`, `firebase use --add` (pick your project), `firebase deploy`.
     This also publishes the rules from `database.rules.json`.
   - **GitHub Pages / Cloudflare Pages / Netlify:** upload the contents of `public/`.
7. Open `https://YOUR-LINK/check.html`. Every line must be green. Then use the app as usual.

## Selling it to someone else
The buyer repeats steps 1 to 7 with their own Firebase account (10 minutes), so the database and
the link are theirs. Nothing else is shared with you.

## Free plan limits (Spark), check the current numbers in the Firebase console
- About 100 devices connected at the same time (each phone or screen uses one). A ring needs about 8.
- About 10 GB of data downloaded per month. This version sends about 1 KB per update (photos are kept out
  of the live data and only fetched once), so thousands of bouts fit in the allowance.
- If a limit is exceeded Firebase can pause the database until the next period, so keep the photos small.

## Good to know
- Anyone who knows a ring code can join that ring (same as before). The rules stop people reading the list of rings.
- "Online" status of a device updates within about 30 seconds, not instantly.
- Press **Save result file** after each bout as a backup.
- The Node server (`server.js`) still works if you leave `config.js` empty (for example on a Raspberry Pi at the venue).
