# Command Center

A small personal app in a single HTML file, with three screens:

- **Today** (opens first): one list of what to do now (anything overdue, due today or picked for today), with a box that turns a sentence into a task. `call dentist Thursday 2pm` becomes "Call dentist" on Thursday at 2:00 PM. Add `@project`, `daily`, `weekdays`, `9-10am`, `urgent` or `someday`. Tap a task to edit its day, time, repeat days, project, sub-tasks or notes. Next 7 days, Later, No date and Done today sit below, folded. Switch the list to **By project** to see each project's open tasks, and to make, rename, color, finish or delete projects.
- **Clock**: the punch clock, every time entry in the pay period (editable), pay per period and your rate with overtime counted. If you're still clocked in after 12 hours, or since an earlier day, the app asks whether you forgot to clock out (on Today, on Clock and as a red dot on the tab) and lets you type when you stopped.
- **Calendar**: tasks with a date or time, as a month, 3 days or one day. Pay period starts and hours on the clock show on each day.

**Sub-tasks** show under their task with their own check boxes; add them in the task's sheet. Checking off a task also checks off its open sub-tasks (Undo puts them back).

Settings (the gear) holds auto-save, backup and restore, and the theme.

Your saved data from the earlier, bigger version carries over unchanged: same storage key, same database row. Things that version kept (phases, templates, inbox, XP) stay in your data; this version simply doesn't show them.

## Open it

Download `index.html` and open it in a browser. No install, server or build step is needed.

## Host it on Vercel

The app is a static file, so Vercel serves `index.html` at `/` with no build:

- Framework Preset: **Other**
- Build Command: none (leave empty)
- Output Directory: no override
- Root Directory: leave blank

The site also has a small save API (`api/state.js`), so Vercel installs one package (`@neondatabase/serverless`) from `package.json`. Nothing needs building.


## On your iPhone

Below 760px wide the app uses a bottom tab bar (Today, Clock, Calendar), 44px buttons, 16px text in fields so Safari doesn't zoom, full-screen edit sheets and the pay table as stacked cards.

To install it, open your Vercel site in Safari, tap **Share → Add to Home Screen**. It opens full screen on Today with its own icon (`manifest.webmanifest`, `icons/`). A small service worker (`sw.js`) keeps the last copy of the page so it still opens with no signal; it always tries the network first and never caches the save API.

## Auto-save to your database

On your Vercel site, every change is saved to your Neon database a moment after you make it, so you never need to download and re-import backups. A small badge at the top of the app shows **Saved**, **Saving…**, **Offline** or **Not saving**.

### One-time setup on Vercel

1. Open your project on vercel.com, then **Settings → Environment Variables**.
2. Check that `DATABASE_URL` is listed. Connecting Neon to the project adds it. If it is missing, open **Storage**, pick your Neon database and connect it to this project.
3. Add a new variable named `SYNC_PASSCODE`. Make the value a long passphrase only you know (for example four random words). Tick Production, Preview and Development, then **Save**.
4. Go to **Deployments**, open the menu (⋯) on the latest deployment and choose **Redeploy**. New variables only take effect after a redeploy.
5. Open your site, tap the **gear** (Settings), type the same passcode under **Auto-save** and press **Turn on auto-save**.

The first time, whatever is on that device is uploaded and the database table is created automatically. On every other device or browser, open the site and enter the passcode once; it loads your saved data.

### How it behaves

- The app still keeps a copy in the browser (`localStorage`), so it opens instantly and keeps working offline. Changes made offline are saved when the connection is back.
- When the app opens or comes back into view, it fetches the latest copy from the database, so changes from your phone show up on your laptop and the other way round.
- If two devices both changed things before syncing, the newest copy wins. The other one is never thrown away: it is kept as a **safety copy** under Settings (the last three), where you can download or restore it.
- Your site address is public, so the save API refuses any request without the passcode. The passcode is stored only in your browser.
- **Download backup** still works if you want an extra copy now and then.
- A file opened from your own computer (not the website) does not auto-save; it keeps working the old way, with backups.

### Developing locally

`npm install`, then `npm test` runs the API tests against an in-memory Postgres. `SYNC_PASSCODE=test node dev/server.js` serves the app at http://localhost:3000 with a temporary database.

## Secrets

`SYNC_PASSCODE` and `DATABASE_URL` live only in Vercel's settings and must never be committed. The passcode is stored only in your browser.
