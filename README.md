# Aquarium Diary

A personal diary app for aquarium tanks, built for one Android phone.

- **Tanks** with their latest water values at a glance
- **Log** water tests, water changes, additive doses, filter cleanings, medical events
  (illness, injury, recovery, pregnancy, births, eggs, molting) and deaths, on one timeline
- **Graphs** of any water parameter over time, with water changes marked
- **Livestock** per tank, with exact or estimated counts and a history per species.
  Logging a death or a birth updates the count automatically.
- Light and dark mode follow the phone's setting

Everything is stored on the device (IndexedDB via Dexie); there is no server and no account.
Use **Export** on the home screen to save a JSON backup and **Import** to restore one.

Stack: Vite + React + TypeScript + Tailwind, packaged for Android with Capacitor.

## Develop in the browser

```sh
npm install
npm run dev    # http://localhost:5173
npm test       # data-logic tests (Vitest, in-memory IndexedDB)
```

## Build the Android app

Needs JDK 21 and the Android SDK. If JDK 21 isn't your default Java, prefix the Gradle command with
`JAVA_HOME=/opt/homebrew/opt/openjdk@21` (Homebrew path on macOS).

```sh
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Or run it straight on a connected phone with `npx cap run android`.
CI runs the tests and builds the same debug APK on every push; download it from the run's artifacts.

## Where things live

| Path | What |
|---|---|
| `src/db.ts` | Database schema, tanks, livestock, backup |
| `src/timeline.ts` | The log types, the merged timeline, saving/deleting logs and automatic livestock counts |
| `src/pages/` | The two screens: tank list and tank detail |
| `src/components/` | Forms, lists, the chart |
| `src/ui/` | Header, bottom sheet, floating button, Android back-button handling |
| `src/index.css` | Theme colours (light and dark) as CSS variables |
| `assets/icon.svg` | App icon source. `npm run icons` regenerates the Android icons and splash screens (needs Playwright's Chromium; set `CHROMIUM_PATH` to use another Chromium binary). |

## Changing the database

Add a new `this.version(n).stores({...})` block in `src/db.ts`; never edit an existing one, or phones
with data from the older version can't upgrade. New tables also go in `TANK_CHILD_TABLES` and the
backup functions, and `BACKUP_FORMAT_VERSION` goes up by one.
