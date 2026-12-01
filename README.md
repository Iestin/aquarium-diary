# Aquarium Diary

A diary for aquarium tanks: livestock, water tests, water changes and deaths.
Everything is stored on the device (IndexedDB via Dexie); there is no server.
Use **Export** on the home screen to save a JSON backup and **Import** to restore one.

Stack: Vite + React + TypeScript + Tailwind, packaged for Android with Capacitor.

## Develop in the browser

```sh
npm install
npm run dev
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

Or open `android/` in Android Studio with `npx cap open android`.

The app icon is drawn in `assets/icon.svg`. After editing it, run `npm run icons` to regenerate the PNGs and
Android icon/splash resources (needs Playwright's Chromium; set `CHROMIUM_PATH` to use another Chromium binary).
CI builds the same debug APK on every push to any branch; download it from the run's artifacts.
