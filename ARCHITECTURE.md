# BayesVest Mobile App Architecture

> **Framework:** React Native with Expo  
> **Language:** TypeScript  
> **Architecture:** Feature-First / Modular Architecture

---

## Architecture Pattern

This project uses a **Feature-First (Modular) Architecture** with influences from:

| Pattern | How We Use It |
|---------|---------------|
| **Feature Slicing** | Each feature is a self-contained module with its own screens, components, hooks, and services |
| **Clean Architecture** | Clear separation between UI (screens), business logic (hooks), and data (services) |
| **Container/Presenter** | Screens act as containers, components are presentational |

### Why Feature-First?

- ✅ **Scalability** - Add new features without touching existing code
- ✅ **Team Collaboration** - Different devs can work on different features
- ✅ **Code Colocation** - Related files live together
- ✅ **Easy Refactoring** - Delete a folder to remove a feature
- ✅ **Clear Boundaries** - Features only import from `shared/` or their own folder

---

## Folder Structure

```
mobile-app/
├── App.tsx                 # Entry point
├── app.json                # Expo config
├── package.json            # Dependencies
│
├── assets/                 # Static assets (images, fonts)
│
└── src/
    ├── app/                # App-level concerns
    │   ├── navigation/     # React Navigation stacks/tabs
    │   └── providers/      # Context providers (Auth, Theme)
    │
    ├── shared/             # Cross-cutting utilities
    │   ├── components/     # Reusable UI (Button, Card, Input)
    │   ├── constants/      # Design tokens (Colors, Spacing)
    │   ├── hooks/          # Common hooks (useDebounce, useApi)
    │   ├── services/       # API client, storage
    │   ├── types/          # Global TypeScript types
    │   └── utils/          # Helper functions
    │
    └── features/           # Feature modules
        ├── auth/
        ├── portfolio/
        ├── predictions/
        ├── alerts/
        └── settings/
```

### Feature Module Structure

Each feature follows the same internal structure:

```
features/auth/
├── index.ts            # Public exports
├── screens/            # Screen components
│   └── LoginScreen.tsx
├── components/         # Feature-specific UI
│   └── AuthInput.tsx
├── hooks/              # Feature-specific hooks
│   └── useLogin.ts
├── services/           # API calls
│   └── index.ts
└── types.ts            # Feature-specific types (optional)
```

---

## Import Rules

| From | Can Import From |
|------|-----------------|
| `features/auth/*` | `shared/*`, `features/auth/*` only |
| `features/portfolio/*` | `shared/*`, `features/portfolio/*` only |
| `shared/*` | `shared/*` only |
| `app/*` | `shared/*`, `features/*/screens` |

**Golden Rule:** Features never import from other features directly. Use `shared/` for cross-feature code.

---

## Packages & Dependencies

### Core

| Package | Purpose |
|---------|---------|
| `expo` | React Native development platform |
| `react-native` | Mobile UI framework |
| `typescript` | Type safety |

### Networking & Storage

| Package | Purpose |
|---------|---------|
| `axios` | HTTP client with interceptors |
| `@react-native-async-storage/async-storage` | Persistent storage for auth tokens |

### Navigation (To Be Added)

| Package | Purpose |
|---------|---------|
| `@react-navigation/native` | Navigation framework |
| `@react-navigation/stack` | Stack navigator |
| `@react-navigation/bottom-tabs` | Tab navigator |

### State Management (To Be Added)

| Package | Purpose |
|---------|---------|
| `zustand` or `@tanstack/react-query` | Lightweight state/cache management |

---

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                         SCREEN                               │
│  (Combines UI + Business Logic via hooks)                    │
│                                                              │
│  const { data, loading } = usePortfolios();                 │
│  return <PortfolioList data={data} loading={loading} />;    │
└──────────────────────────┬──────────────────────────────────┘
                           │ calls
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                          HOOK                                │
│  (Encapsulates fetching, caching, error handling)           │
│                                                              │
│  export const usePortfolios = () => {                       │
│      const [data, setData] = useState([]);                  │
│      useEffect(() => portfolioService.getAll()..., []);     │
│      return { data, loading };                              │
│  };                                                         │
└──────────────────────────┬──────────────────────────────────┘
                           │ calls
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                        SERVICE                               │
│  (API calls, no business logic)                             │
│                                                              │
│  export const portfolioService = {                          │
│      getAll: () => apiClient.get('/portfolios'),            │
│  };                                                         │
└──────────────────────────┬──────────────────────────────────┘
                           │ uses
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      API CLIENT                              │
│  (Axios with interceptors for auth)                         │
└─────────────────────────────────────────────────────────────┘
```

---

## Design Tokens

Located in `src/shared/constants/`:

```typescript
// Colors - Dark finance theme
Colors.primary    // #1E3A5F (Deep blue)
Colors.accent     // #D4AF37 (Gold)
Colors.success    // #10B981 (Green - gains)
Colors.danger     // #EF4444 (Red - losses)
Colors.background // #0F172A (Dark navy)

// Spacing (multiples of 4)
Spacing.xs   // 4
Spacing.sm   // 8
Spacing.md   // 12
Spacing.base // 16
Spacing.lg   // 20
Spacing.xl   // 24

// Border Radius
BorderRadius.sm   // 4
BorderRadius.md   // 8
BorderRadius.lg   // 12
BorderRadius.xl   // 16
BorderRadius.full // 9999 (pill)
```

---

## Commands

```bash
# Install dependencies
npm install

# Start Expo development server
npx expo start

# Run on iOS simulator
npx expo run:ios

# Run on Android emulator
npx expo run:android

# Build for production
eas build
```

---

## Adding a New Feature

1. Create folder: `src/features/newfeature/`
2. Add internal structure:
   ```
   newfeature/
   ├── index.ts
   ├── screens/
   ├── components/
   ├── hooks/
   └── services/
   ```
3. Create service methods in `services/index.ts`
4. Build screens using shared components
5. Add navigation in `app/navigation/`
6. Export from `index.ts`

---

## Best Practices

1. **Keep screens thin** - Move logic to hooks
2. **Type everything** - Use TypeScript strictly
3. **Colocate related code** - Feature files stay together
4. **Shared = truly shared** - Only promote to `shared/` if used by 2+ features
5. **Barrel exports** - Each folder has `index.ts`
6. **Consistent naming** - `SomethingScreen.tsx`, `SomethingCard.tsx`, `useSomething.ts`
