# Semicolon — Developer Learning Platform (Web + Android)

Semicolon is a React 19 + Vite 8 + Supabase developer learning platform deployed on **Cloudflare Pages** (web) and packaged as a native **Android** application (`com.semicolon.app`) using **Capacitor 8** and **Gradle CLI**.

## Quick Start (Web)

```powershell
Copy-Item .env.example .env   # Fill in VITE_SUPABASE_ANON_KEY
npm.cmd install
npm.cmd run dev
```

Build & deploy:
```powershell
npm.cmd run build
npm.cmd run lint
npm.cmd run test
npm.cmd run deploy
```

## Android Build (Capacitor 8 + Gradle, No Android Studio)

See [ANDROID_SETUP.md](ANDROID_SETUP.md) for the complete Windows JDK 21 + Android SDK 36 + Gradle + ADB guide, Firebase Cloud Messaging (FCM) setup, and Supabase migration instructions.

```powershell
npm.cmd run cap:sync         # Build dist/ + sync android/
npm.cmd run android:debug    # Build debug APK
npm.cmd run android:install  # Install directly to USB-connected Android phone
npm.cmd run android:release  # Build signed release APK
npm.cmd run android:bundle   # Build signed Google Play AAB
```

## Security & Payments Notes
- **Payments are currently disabled** (`We are currently in development — Payments & Pro plans coming soon`).
- Database hardening migrations live in [supabase/migrations/001_security_rls_and_rpcs.sql](supabase/migrations/001_security_rls_and_rpcs.sql).
- Never commit `.env`, `android/app/google-services.json`, or signing keystores (`.jks` / `.keystore`).
