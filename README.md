# FieldOps – Mobile Operations Manager

FieldOps is a lightweight field operations and task management mobile app built with **React Native + Expo + TypeScript**. It is designed as a clean, production-oriented sample for practicing mobile delivery workflows (local dev, EAS Build, EAS Submit, EAS Update) while keeping runtime scope simple and fully local.

## 1. Project overview

FieldOps helps a field operator manage daily work from a phone:

- **Dashboard** – welcome context, summary stats (total/completed/pending), completion progress, quick actions, and recent activity.
- **Tasks** – assigned task list with priority/due date/status, status filtering, status updates, and a task details screen.
- **Incident Reports** – create incident reports (title, description, severity, category, location) and review previously submitted reports.
- **Profile** – user info, settings section, and a local demo logout action.

**Data & persistence:** The app runs entirely locally with sensible mock seed data. Tasks, incident reports, and profile data are persisted on-device using AsyncStorage (no backend).

## 2. Technology stack

- **React Native** (Expo-managed)
- **Expo SDK 58** (latest stable SDK used by this project)
- **TypeScript** (strict)
- **Expo Router** (file-based navigation)
- **React Native StyleSheet** (styling)
- **AsyncStorage** (`@react-native-async-storage/async-storage`) for local persistence
- **@expo/vector-icons (Ionicons)** for icons
- **Jest + jest-expo** for unit tests
- **ESLint (eslint-config-expo)** for linting

No backend, Docker, or Kubernetes.

## 3. Prerequisites

- **Node.js** LTS (Node 20+ recommended; project was verified with Node 24)
- **npm** (bundled with Node)
- **Expo Go** app on a device (for quick local preview) or an Android/iOS emulator/simulator
- For native builds/submission: an [Expo account](https://expo.dev) and EAS CLI (`npx eas-cli@latest ...`)

> This is a CNG (Continuous Native Generation) project: there are no committed `ios/` or `android/` folders. Native projects are generated/configured via Expo config/plugins.

## 4. Local development setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run start
   ```
3. Run on a platform:
   ```bash
   npm run android   # Android emulator/device
   npm run ios       # iOS simulator (macOS only)
   npm run web       # Web preview
   ```

Scan the QR code with Expo Go (or press `a` / `i` in the terminal for emulator/simulator).

## 5. Application directory structure

```text
.
├── app.config.ts              # Expo app config (name, IDs, runtimeVersion, updates)
├── eas.json                   # EAS Build/Submit/Update profiles & channels
├── package.json
├── tsconfig.json
├── eslint.config.js
├── assets/                    # App icons/images
└── src/
    ├── app/                   # Expo Router routes (screens & navigation)
    │   ├── _layout.tsx        # Root stack layout + providers
    │   ├── (tabs)/
    │   │   ├── _layout.tsx    # Bottom tab navigator
    │   │   ├── index.tsx      # Dashboard
    │   │   ├── tasks.tsx      # Tasks list/filter/update
    │   │   ├── reports.tsx    # Incident report form + list
    │   │   └── profile.tsx    # Profile & settings
    │   └── tasks/
    │       └── [id].tsx       # Task details screen
    ├── components/            # Reusable UI components
    ├── constants/             # Theme tokens and app config constants
    ├── data/                  # Mock seed data
    ├── hooks/                 # Custom hooks (theme, tasks, reports, profile)
    ├── services/              # Storage and domain data services
    ├── types/                 # TypeScript domain interfaces/types
    ├── utils/                 # Pure utility/business helpers (tested)
    └── __tests__/             # Jest unit tests
```

**Architecture notes:** UI screens consume hooks (`useTasks`, `useReports`, `useProfile`) which call small service modules. Services handle AsyncStorage persistence and mock-data seeding. Pure business logic (stats/filtering/formatting) lives in `utils/` and is unit-tested. Theme tokens are centralized in `constants/theme.ts` with light/dark palettes.

## 6. Available npm scripts

| Script | Description |
|---|---|
| `npm run start` | Start Expo dev server |
| `npm run android` | Start on Android |
| `npm run ios` | Start on iOS (macOS) |
| `npm run web` | Start on web |
| `npm run lint` | Run ESLint (Expo config) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Run Jest tests once |
| `npm run test:watch` | Run Jest in watch mode |
| `npm run update:staging` | Publish an OTA update to the staging channel |
| `npm run update:production` | Publish an OTA update to the production channel |
| `npm run update:status` | List EAS update history |
| `npm run update:rollback:production` | Roll production back to the embedded update |

## 7. Testing instructions

Run unit tests:
```bash
npm run test
```

Run type checking:
```bash
npm run typecheck
```

Run lint:
```bash
npm run lint
```

The included tests cover important pure business logic (task stats/filtering/sorting/overdue checks) and the storage service wrapper.

## 8. EAS configuration overview

EAS config lives in `eas.json` and app config in `app.config.ts`.

### Build profiles (`eas.json`)
- **development** – development client, internal distribution, `channel: development`, `APP_ENV=development`, Android APK for easy internal install.
- **staging** – internal distribution, `channel: staging`, `APP_ENV=staging`, Android APK.
- **production** – store-oriented build, `channel: production`, `APP_ENV=production`, `autoIncrement: true`.

`appVersionSource` is set to `remote` for managed versioning with EAS.

### Update channels
- Staging builds receive updates published to the **`staging`** channel.
- Production builds receive updates published to the **`production`** channel.
- Development builds use the **`development`** channel.

### Runtime version policy (EAS Update)
`app.config.ts` sets:
```ts
runtimeVersion: { policy: 'appVersion' }
```
This means OTA updates are only compatible with native builds sharing the same app `version`. **Bump `version` when you ship a native change** (new native module, config plugin change, native config change, SDK/native runtime change). This prevents incompatible updates from reaching users on incompatible native runtimes.

### OTA behavior (in-app)
- `expo-updates` is installed and configured (`plugins: ['expo-updates']`, `updates.url` derived from the EAS project ID).
- On app start (`src/hooks/useOtaUpdates.ts`), the app checks for updates, downloads a compatible update when available, and **applies it on the next app launch** (safe, no forced mid-session reload).
- Update-check/download failures are handled gracefully (logged, non-fatal) so the app remains usable offline.
- Development mode skips update checks; real OTA validation requires an EAS-built binary (not Expo Go).

### OTA limitations (important)
- **OTA updates can deliver**: JS/TS code and asset changes compatible with the installed native runtime.
- **OTA updates cannot deliver**: native code changes, new/changed native modules, native project config requiring a rebuild, or SDK/runtime changes. Those require a new EAS build and store/internal distribution.

### App identifiers / version
- Android package: `com.fieldops.app` (placeholder – change for real release)
- iOS bundle identifier: `com.fieldops.app` (placeholder – change for real release)
- Version: `1.0.0`

### EAS project setup (required before real EAS builds/updates)
1. Install/login:
   ```bash
   npx eas-cli@latest login
   ```
2. Initialize/link the project (sets a real EAS project ID):
   ```bash
   npx eas-cli@latest init
   ```
3. After init, update `app.config.ts`:
   - set `extra.eas.projectId` to the real project ID
   - set `updates.url` to `https://u.expo.dev/<your-project-id>`
   - optionally set `owner` to your Expo username/org

Do **not** commit real signing credentials. Use EAS-managed credentials or your secure CI secrets.

## 9. Android and iOS build instructions

> Run commands with `npx eas-cli@latest ...` (or `bunx eas-cli ...` in Bun projects).

### Configure credentials (first time)
```bash
npx eas-cli@latest credentials
```
Follow the prompts to let EAS manage signing credentials (recommended). Do not commit keystores, certificates, or provisioning profiles.

### Build
Development (internal):
```bash
npx eas-cli@latest build --profile development --platform android
npx eas-cli@latest build --profile development --platform ios
```

Staging (internal):
```bash
npx eas-cli@latest build --profile staging --platform android
npx eas-cli@latest build --profile staging --platform ios
```

Production:
```bash
npx eas-cli@latest build --profile production --platform android
npx eas-cli@latest build --profile production --platform ios
```

### Submit (store)
After configuring app store credentials/metadata:
```bash
npx eas-cli@latest submit --profile production --platform android
npx eas-cli@latest submit --profile production --platform ios
```

## 10. OTA update instructions

> Full lifecycle, testing workflow, rollback playbook, and release-safety checklist: **[docs/OTA-DEPLOYMENT.md](docs/OTA-DEPLOYMENT.md)**.

Publish JS/asset-only updates to the matching channel:

```bash
# Staging channel (for staging builds)
npx eas-cli@latest update --channel staging --message "Describe the change"

# Production channel (for production builds)
npx eas-cli@latest update --channel production --message "Describe the change"
```

Guidelines:
- Only publish OTA updates for changes that are compatible with the installed native runtime.
- If you changed native code/config/plugins or bumped SDK/native deps in a way that affects runtime, create a new build and bump `version` (runtimeVersion policy is `appVersion`).
- Test the update on a build from the same channel/profile before promoting broadly.

## 11. Environment configuration

This app is local-only and does not require secrets. Environment is handled simply:

- `APP_ENV` is set per EAS build profile (`development` / `staging` / `production`) in `eas.json` and exposed via `extra.appEnv` in `app.config.ts`.
- No `.env` secrets are required.
- **Do not hardcode secrets** in source. If you later add real APIs, use EAS environment variables/secrets and access them via Expo config/env handling (never commit secret values).

## Quality checks (verified locally)

The following were executed in this workspace:
- `npm run typecheck` (pass)
- `npm run lint` (pass)
- `npm run test` (pass, 2 suites / 10 tests)
- `npx expo config --json` (Expo config resolves)
