# Themis Swim LAB

A coach's deck tool for daily swim sessions: plan view, set swap, recording times and feeling, reports. It is a web app that installs on a phone's home screen and works offline.

> **All swimming sets and training plans used with this app are the work of coach Themis and are not included in this repository; they are available upon request.**

What is here is the app only, with a small **demo** week of generic sets (for example 8 x 100 free @1:40) so the layout can be seen. Swimmers in the demo appear as initials and age: A.M.D. (15), A.F. (13), M.V. (12), A.M. (12).

![Day view](screenshots/1-day.png) ![Set cards](screenshots/2-sets.png) ![Recording](screenshots/3-record.png) ![Data connection](screenshots/4-connect.png)

## What it does

- **Day view**: each session as closed set cards (name, metres, clock), repetitions x distance and send-off in bold, zone and target chips.
- **Set swap**: replace a set with another of the same kind; a warning shows when the session leaves the group's volume range.
- **Recording**: times, RPE and feeling per swimmer, two taps away; conditions of the day; race results.
- **Reports**: week / month summaries and charts per swimmer.
- **Offline**: after the first visit everything runs without a network.

## Install

- **iPhone / iPad**: open the site in **Safari** > Share > **Add to Home Screen**. Open it once from the icon while online.
- **Android**: open the site in Chrome > menu > **Install app** (or Add to Home screen).
- Records made without a data connection stay on that device only (Profile > Export makes a backup).

## Connect a private data repository (optional)

The real plan and the records live in a second, **private** GitHub repository; this public one never sees them.

1. Create a private repository with `data/` and `records/` folders (`data/plan-el.json`, `plan-en.json`, `alt-el.json`, `alt-en.json`, `alt-index.json`, `notebook-sets.json`, `roster.json`, and optionally `i18n-el.json` for a second interface language).
2. On GitHub: Settings > Developer settings > Personal access tokens > **Fine-grained tokens** > Generate new token. Repository access: **Only select repositories** > the private repository. Permissions: **Contents: Read and write** (Metadata: Read-only is added automatically). Nothing else.
3. In the app: Profile > **Data connection** > owner, repository, branch, token > Connect.

The token is stored on that device only and is never part of this site. Disconnect deletes it together with the downloaded plan. Every saved record is written to `records/<collection>/<id>.json`; records made offline wait in a queue and are sent when the device is online again. The header shows the state (synced, pending or error).

## Build

```
python3 demo/make_demo.py     # writes the demo data
python3 build.py              # src/ + demo/ -> docs/  (GitHub Pages: branch main, folder /docs)
python3 tools/check_public.py # refuses private data, large or unexpected files
```

Python 3 standard library only; no other dependencies.

## Licence

The app code is under the MIT licence (see `LICENSE`). The bundled fonts keep their own licence (`src/fonts/OFL-NOTICE.txt`). The licence covers the code only: no training content is part of this repository.
