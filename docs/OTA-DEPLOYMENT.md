# OTA Deployment Guide (EAS Update) – FieldOps

This document describes the complete **over-the-air (OTA)** update lifecycle for FieldOps using **Expo Updates + EAS Update**.

> **Important:** OTA testing must use an **EAS-built application** with `expo-updates` configured (a development/preview/production build). **Expo Go and local-only code changes do not validate real OTA delivery** for this project.

## 1. What OTA can (and cannot) deliver

### Safe for OTA (JS/assets only, same native runtime)
Publish an OTA update when the change is **JavaScript/TypeScript or assets only** and compatible with the installed native binary, for example:
- UI copy/layout/style changes (e.g. dashboard welcome text)
- React component logic, navigation screens, hooks/services written in JS/TS
- Image/asset swaps bundled by Metro
- Bug fixes in JS business logic

### Requires a NEW native build (not OTA)
Create a new EAS build (and reinstall/ship through stores/internal distribution) when you change anything native/runtime-related, including:
- Adding/upgrading native modules or Expo SDK packages that change native code
- Changing config plugins (`app.config.ts` `plugins`) or native config (icons, permissions, package/bundle ID, splash, etc.)
- Upgrading Expo SDK / React Native / native runtime
- Any change that requires `runtimeVersion` to differ

**Why:** native binaries contain the native runtime. OTA only replaces the JS bundle/assets.

## 2. How compatibility is enforced (release safety)

FieldOps is configured to prevent incompatible updates:

- **`runtimeVersion` policy = `appVersion`** (`app.config.ts`):
  - Updates are only compatible with builds whose app `version` matches.
  - **Bump `version`** whenever you make a native/runtime change. This creates a new runtimeVersion so old binaries will not receive incompatible OTAs.
- **Channels map 1:1 to build profiles** (`eas.json`):
  - `development` profile → `channel: development`
  - `staging` profile → `channel: staging`
  - `production` profile → `channel: production`
- **Update URL** uses the EAS project ID (`updates.url = https://u.expo.dev/<projectId>`).
- **Controlled apply behavior** (`src/hooks/useOtaUpdates.ts`):
  - checks for updates on app start
  - downloads compatible updates
  - applies them **on the next app launch** (safe, no forced mid-session reload)
  - handles failures gracefully; app remains usable offline
- **No force update / no incompatible delivery**: expo-updates only applies updates matching the build’s runtimeVersion & channel.

## 3. One-time project setup (required before real OTA)

1. Install dependencies and log in:
   ```bash
   npm install
   npx eas-cli@latest login
   ```
2. Link/init the EAS project (creates real project ID):
   ```bash
   npx eas-cli@latest init
   ```
3. Update `app.config.ts` with the real values (must match):
   - `EAS_PROJECT_ID = '<real-project-id>'`
   - `updates.url` (derived) becomes `https://u.expo.dev/<real-project-id>`
   - `extra.eas.projectId = '<real-project-id>'`
   - (optional) set `owner` to your Expo username/org
4. Confirm config resolves:
   ```bash
   npx expo config --json
   ```
5. Commit the config (never commit signing credentials).

## 4. Build the OTA-capable app (per channel)

Build an installable binary that can receive OTA updates (use EAS Build, not Expo Go):

```bash
# Staging (internal) - Android APK recommended for easy testing
npx eas-cli@latest build --profile staging --platform android

# Production
npx eas-cli@latest build --profile production --platform android
# iOS (requires Apple credentials)
npx eas-cli@latest build --profile staging --platform ios
```

Install the resulting build on a device/emulator. This installed binary is what will receive OTA updates for its channel (as long as runtimeVersion/app version matches).

## 5. Publishing OTA updates

### Staging (safe test channel)
```bash
npm run update:staging -- --message "Staging: <clear description>"
# or explicitly:
npx eas-cli@latest update --channel staging --message "Staging: <clear description>"
```

### Production (protected)
```bash
npm run update:production -- --message "Production: <clear description>"
# or explicitly:
npx eas-cli@latest update --channel production --message "Production: <clear description>"
```

> Always use a clear, human-readable `--message` (what changed, why, ticket/PR ref).

### Check update status/history
```bash
npm run update:status
# or
npx eas-cli@latest update:list
npx eas-cli@latest update:view
```

## 6. How the app applies updates (behavior)

Implemented in `src/hooks/useOtaUpdates.ts` and mounted in `src/app/_layout.tsx`:

1. App starts.
2. If updates are enabled and not in dev mode, it calls `Updates.checkForUpdateAsync()`.
3. If a compatible update is available, it calls `Updates.fetchUpdateAsync()`.
4. The update is **applied on the next app launch** (no forced reload during an active session).
5. If offline / check fails / no update, the error is logged and the app continues normally.

This means the typical user flow is: **open app (download happens) → close app → reopen app (new update runs)**.

## 7. Complete OTA lifecycle (test & document this workflow)

Follow this exact flow to validate OTA end-to-end.

### A. Install initial build
1. Ensure `EAS_PROJECT_ID` is real and config resolves.
2. Build & install staging build:
   ```bash
   npx eas-cli@latest build --profile staging --platform android
   ```
3. Install the APK on a device/emulator and open it. Confirm the dashboard shows the current welcome message (`Welcome back, Alex`).

### B. Make a visible UI change (JS-only)
1. Edit `src/app/(tabs)/index.tsx` welcome text, e.g.:
   - from `Welcome back, Alex`
   - to `Welcome back, Alex (Staging OTA v1)`
2. Confirm it is JS-only (no native changes).

### C. Publish OTA to staging
```bash
npx eas-cli@latest update --channel staging --message "Staging: dashboard welcome copy v1"
```

### D. Verify update WITHOUT reinstalling
1. On the device with the **already-installed staging build**, fully close and reopen the app (it checks/downloads).
2. Fully close and reopen the app again — the new welcome message should appear.
3. Confirm no reinstall was performed. (Optionally verify with `npx eas-cli@latest update:list`.)

### E. Promote to production
1. Merge the same tested JS-only change to the protected production branch (see Release Safety).
2. Build/install a production-profile app (if not already installed) from that branch:
   ```bash
   npx eas-cli@latest build --profile production --platform android
   ```
3. Publish the verified change to production:
   ```bash
   npx eas-cli@latest update --channel production --message "Production: dashboard welcome copy v1"
   ```
4. Verify on a production-channel installed build (close/reopen twice).

### F. Publish a deliberately testable subsequent update
1. Make another obvious JS-only change, e.g. `Welcome back, Alex (Production OTA v2)`.
2. Publish to production:
   ```bash
   npx eas-cli@latest update --channel production --message "Production: dashboard welcome copy v2 (rollback test)"
   ```
3. Verify the v2 message arrives on the installed production build.

### G. Roll back to previous update (demonstrate rollback)
Use EAS rollback:

```bash
# Option A (recommended for demo): roll back to the embedded update baked into the binary
npx eas-cli@latest update:roll-back-to-embedded --channel production --platform android --message "Rollback: revert dashboard copy v2"

# Option B: roll back to a previous published update group (interactive guide)
npx eas-cli@latest update:rollback

# Option B (non-interactive): republish a specific previous update group by ID
npx eas-cli@latest update:rollback <GROUP_ID> --platform android --non-interactive
```

Then on the device: close/reopen the app (download rollback) and close/reopen again (apply). Confirm the app returns to the previous (v1/embedded) content.

**Document the result** (date, channel, update group ID, message, who verified) in your release notes/PR.

## 8. Rollback playbook (when something goes wrong)

1. **Identify bad update**: `npx eas-cli@latest update:list` (note group ID, channel, runtime).
2. **Stop the bleeding**: roll back production immediately (pick one):
   ```bash
   # Fastest/safest: return users to the binary's embedded bundle
   npx eas-cli@latest update:roll-back-to-embedded --channel production --platform all --message "Rollback: revert bad OTA"

   # Or republish a known-good previous update group
   npx eas-cli@latest update:rollback <GOOD_GROUP_ID> --platform all --non-interactive --message "Rollback: republish known-good update"
   ```
3. **Verify** on a production build (close/reopen twice).
4. **Fix forward** on a branch, PR + CI green, merge to production branch, publish a new OTA with a clear message.
5. **If the bad change was native/runtime-incompatible**: do NOT OTA. Bump `version` (runtimeVersion), ship a new build.

## 9. Release safety checklist (CI/CD)

- [ ] Change is classified: **OTA-safe (JS/assets)** vs **native build required**.
- [ ] If native change: bump `version` in `app.config.ts` (runtimeVersion policy = appVersion).
- [ ] `npm run typecheck`, `npm run lint`, `npm run test` pass.
- [ ] PR reviewed; merged to the **protected production branch** only via PR.
- [ ] CI checks required before merge/deploy (see `.github/workflows/ci.yml`) — enforce in GitHub branch protection for `production`.
- [ ] Staging OTA published and verified on a staging EAS build.
- [ ] Production OTA published **only from protected production branch** with a clear `--message`.
- [ ] Rollback command ready; on-call knows the last good update group ID.

**Recommended GitHub branch protection (production):** require PR, require status check `CI / quality` to pass, require up-to-date branch, restrict who can push. This ensures only CI-verified code reaches the branch used for production OTA publishes.

## 10. Operational notes

- **Do not publish to production from feature branches.** Only from the protected production branch after CI passes.
- **Never fake OTA** with Expo Go/local reload; use an EAS-built binary.
- **Offline**: check failures are non-fatal; the cached/embedded bundle keeps working.
- **Security**: no secrets in source; use EAS env/secrets for real credentials; never commit signing keys.
