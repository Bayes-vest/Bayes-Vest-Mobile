# BayesVest Mobile App

React Native Expo app with feature-first modular architecture.

## Quick Start

```bash
npm install
npx expo start
```

Scan QR code with Expo Go on your phone.

## Folder Structure

```
src/
├── app/                    # App entry, navigation, providers
│   ├── navigation/         # Stack, Tab navigators
│   └── providers/          # Context providers wrapper
│
├── shared/                 # Shared across all features
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Common hooks
│   ├── services/           # API client, storage
│   ├── constants/          # Colors, fonts, config
│   ├── types/              # Global TypeScript types
│   └── utils/              # Helper functions
│
├── features/               # Feature modules
│   ├── auth/               # Authentication
│   │   ├── screens/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   │
│   ├── portfolio/          # Portfolio management
│   │   ├── screens/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   │
│   ├── predictions/        # Stock predictions
│   │   ├── screens/
│   │   ├── components/
│   │   └── services/
│   │
│   ├── alerts/             # Notifications
│   │   ├── screens/
│   │   ├── components/
│   │   └── services/
│   │
│   └── settings/           # User settings
│       ├── screens/
│       └── components/
│
└── assets/                 # Images, fonts
```

## Feature Module Pattern

Each feature is self-contained with:
- `screens/` - Screen components
- `components/` - Feature-specific UI
- `hooks/` - Feature-specific hooks
- `services/` - API calls for this feature
- `types.ts` - Feature-specific types
- `index.ts` - Public exports

## Backend Connection

Update `src/shared/services/api.config.ts` with your backend URL.
