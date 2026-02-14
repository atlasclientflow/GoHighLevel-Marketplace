# ConnectFlow - GoHighLevel ↔ Wafeq Integration

## Overview

ConnectFlow is a GoHighLevel Marketplace App that connects GoHighLevel sub-accounts (locations) with Wafeq accounting software. The primary use case is automatically creating invoices in Wafeq when a GoHighLevel Opportunity moves to "Closed Won" status. The app handles OAuth flows for GoHighLevel, stores connection credentials per location, receives webhooks for opportunity updates, and provides a frontend dashboard for checking integration health.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Overall Structure
This is a monorepo with three main directories:
- `client/` — React frontend (SPA)
- `server/` — Express.js backend (Node.js)
- `shared/` — Shared types, schemas, and API route contracts used by both client and server

### Frontend Architecture
- **Framework**: React with TypeScript, built with Vite
- **Routing**: `wouter` (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: shadcn/ui (new-york style) with Radix UI primitives, Tailwind CSS for styling
- **Animations**: Framer Motion for smooth transitions
- **Pages**: Home (landing page), Status (check integration health by location ID), Success (post-OAuth confirmation), 404
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`, `@assets/` maps to `attached_assets/`

The frontend is primarily a marketing/status page. The core integration logic is headless (webhook-driven on the backend). The frontend connects to `/api/status/:locationId` to check integration health.

### Backend Architecture
- **Framework**: Express.js on Node.js with TypeScript (compiled via `tsx` in dev, `esbuild` for production)
- **API Design**: Route contracts are defined in `shared/routes.ts` using Zod schemas, providing a typed API contract shared between frontend and backend
- **Key Endpoints**:
  - `GET /ghl/oauth/callback` — Handles GoHighLevel OAuth 2.0 code exchange, stores tokens per location
  - `POST /ghl/webhook` — Receives GoHighLevel webhook events (opportunity stage changes)
  - `POST /wafeq/external-auth` — Stores Wafeq API key and org ID for a location
  - `GET /api/status/:locationId` — Returns connection health for a specific GHL location
- **Raw Body Access**: Express is configured to capture raw request body (for webhook signature verification)
- **Dev Server**: Vite dev server is integrated as middleware in development; static files served in production from `dist/public`

### Data Storage
- **Database**: PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod validation
- **Schema** (defined in `shared/schema.ts`):
  - `connections` table — Stores per-location integration credentials:
    - `ghl_location_id` (unique identifier for each GHL sub-account)
    - `ghl_access_token`, `ghl_refresh_token`, `ghl_token_expires_at`
    - `wafeq_api_key`, `wafeq_org_id`
    - `status` (active/disconnected)
    - Timestamps
  - `logs` table — Audit log for actions like invoice creation, webhook receipt:
    - `ghl_location_id`, `action`, `details` (JSONB), `status`
- **Migrations**: Use `drizzle-kit push` (`npm run db:push`) to sync schema to database
- **Storage Layer**: `server/storage.ts` implements `IStorage` interface with `DatabaseStorage` class, providing CRUD for connections and logging. Uses upsert pattern for connection creation.

### Build System
- **Dev**: `tsx server/index.ts` runs the server with Vite middleware for HMR
- **Production Build**: `script/build.ts` runs Vite build for client and esbuild for server, outputting to `dist/`. Server bundles select dependencies to reduce cold start times.
- **Production Start**: `node dist/index.cjs`

### Key Design Decisions
1. **Shared API Contract**: Route definitions with Zod schemas in `shared/routes.ts` ensure type safety across client and server without code generation.
2. **Per-Location Multi-Tenancy**: Each GHL sub-account (location) gets its own connection record with separate OAuth tokens and Wafeq credentials.
3. **Upsert Pattern**: Connection creation uses `onConflictDoUpdate` to handle re-installations gracefully.
4. **Webhook-Driven Architecture**: The core business logic (creating Wafeq invoices) is triggered by GHL webhooks, not user interaction.

## External Dependencies

### Services & APIs
- **GoHighLevel API v2** (`https://services.leadconnectorhq.com`): OAuth 2.0 for authentication, Opportunities API, Contacts API. Requires `GHL_CLIENT_ID`, `GHL_CLIENT_SECRET`, `GHL_REDIRECT_URI` environment variables.
- **Wafeq API** (`https://api.wafeq.com/v1`): Invoice creation, customer management. Configured via `WAFEQ_BASE_URL` env var (defaults to production). Authentication via API key stored per-location.
- **PostgreSQL**: Primary database. Connection string via `DATABASE_URL` environment variable. Uses `connect-pg-simple` for session storage and `pg` Pool for Drizzle.

### Required Environment Variables
- `DATABASE_URL` — PostgreSQL connection string
- `GHL_CLIENT_ID` — GoHighLevel OAuth client ID
- `GHL_CLIENT_SECRET` — GoHighLevel OAuth client secret
- `GHL_REDIRECT_URI` — OAuth callback URL (e.g., `https://app.beatapp.io/ghl/oauth/callback`)
- `WAFEQ_BASE_URL` — (optional, defaults to `https://api.wafeq.com/v1`)

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — ORM and migration tooling
- `express` — HTTP server
- `axios` — HTTP client for external API calls
- `zod` + `drizzle-zod` — Runtime validation and schema generation
- `@tanstack/react-query` — Client-side data fetching
- `wouter` — Client-side routing
- `framer-motion` — Animations
- `shadcn/ui` ecosystem (Radix UI, Tailwind CSS, class-variance-authority)