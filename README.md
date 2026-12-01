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

Needs JDK 21 and the Android SDK.

```sh
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Or open `android/` in Android Studio with `npx cap open android`.
CI builds the same debug APK on every push to `main` and on pull requests (see the workflow's artifacts).
