# Bridging Hands

A community platform for seeking and offering help. The Next.js app is a thin proxy in front of a separate .NET backend API — it holds no local database.

## Features

- **Create help requests** (errands, tech support, gardening, moving, emotional support)
- **Express interest** in helping others with notes
- **Real-time chat** between request creators and helpers
- **Persistent storage** via a separate .NET backend API (proxied through Next.js API routes)
- **Mock authentication** using local user context

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the dev server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Architecture

- **Frontend**: Next.js 15 with React, Tailwind CSS, Radix UI
- **Backend**: Next.js API routes (`/api/requests`, `/api/interests`, `/api/chat/state`, `/api/ratings`, `/api/users`) proxy requests to an external .NET API (`DOTNET_API_URL`, defaults to `http://localhost:5000`)
- **Database**: Owned by the .NET backend, not this repo — Next.js holds no local data file
- **State**: React Context for UI state (interests, chat) — hydrated from and persisted through the proxied API routes

## Running Tests

```bash
npm run typecheck  # TypeScript validation
npm audit          # Security audit
```

## Agent Workflow

Role-based AI workflow docs are available at:

- `docs/agents-setup.md`
- `.github/agents/manager.agent.md`
- `.github/agents/developer.agent.md`
- `.github/agents/tester.agent.md`
