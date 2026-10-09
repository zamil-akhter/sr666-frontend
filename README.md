# SR666 Frontend

React 19 + TypeScript + Vite application organized with a scalable, feature-based architecture.

## Folder Structure

```text
src/
├── app/                # App shell, providers, central routing, and store setup
├── assets/             # Static images, icons, and fonts
├── components/
│   ├── common/         # Cross-feature components (ErrorBoundary, PageLoader)
│   └── ui/             # Reusable UI primitives (Button, Input, Modal)
├── config/             # Validated environment and runtime configuration
├── constants/          # Static constants and route paths (as const objects)
├── features/           # Self-contained business domains (e.g., auth)
│   └── auth/
│       ├── api/        # Feature-scoped API calls
│       ├── components/ # Feature-scoped UI components
│       ├── hooks/      # Feature hooks and state providers
│       ├── types/      # Feature TypeScript types
│       └── index.ts    # Public API barrel (import only from here)
├── hooks/              # Shared reusable hooks (useDebounce, etc.)
├── layouts/            # Page layout shells (MainLayout, AuthLayout)
├── lib/                # Configured infrastructure clients (apiClient, queryClient, socket)
├── pages/              # Thin route-level pages that compose features and layouts
├── styles/             # Global styles and design tokens
├── types/              # Shared global TypeScript types
├── utils/              # Pure utility functions (cn, formatDate)
└── main.tsx            # Application entry point
```

## Conventions

- **Feature encapsulation:** External modules must import from `@/features/<name>` (`index.ts`), never from internal files inside another feature.
- **Path aliases:** Use `@/` for imports rooted at `src/` instead of deep relative paths.
- **Thin pages:** Keep `src/pages/` focused on composing layouts and feature components; keep business logic inside `src/features/`.
- **English comments:** Write all code comments and documentation in English.
- **Era-safe TypeScript:** Prefer `as const` objects with derived union types instead of TypeScript `enum` (`erasableSyntaxOnly` is enabled).
- **Environment config:** Access `import.meta.env` only through `src/config/env.ts`. Copy `.env.example` to `.env.local` for local overrides.

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build for production
- `npm run lint` — Run ESLint across the repository
- `npm run preview` — Preview the production build locally
