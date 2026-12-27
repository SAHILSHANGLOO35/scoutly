# Scoutly

**Clear answers from the live web, with the sources to check.**

Scoutly is a web research assistant. Ask a question, get a streamed answer with cited sources, and continue researching with suggested follow-up questions. Sign in to keep and revisit conversations.

## What you can do

- Search the web and read a concise answer with source links.
- Ask follow-up questions in the same conversation.
- Sign in with Google or GitHub and revisit saved chats.

## Built with

- **Web:** Next.js, React, and Tailwind CSS
- **API:** Bun and Express
- **Research:** Tavily and OpenRouter
- **Auth:** Supabase
- **Data:** PostgreSQL and Prisma

## Run it locally

### You’ll need

- [Bun](https://bun.sh/) 1.3.13
- Node.js 20.9 or newer
- A PostgreSQL 15+ database
- A Supabase project, an OpenRouter API key and model, and a Tavily API key

Scoutly’s sign-in screen supports Google and GitHub. Configure the provider credentials you want to use in Supabase Auth.

### 1. Clone and install

```bash
git clone https://github.com/SAHILSHANGLOO35/scoutly.git
cd scoutly
bun install
```

### 2. Configure local environment

Create `apps/web/.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000/api/v1/ask/scoutly
```

Create `apps/backend/.env`:

```dotenv
PORT=8000
FRONTEND_URL=http://localhost:3000
DATABASE_URL=<your-postgresql-connection-string>
SUPABASE_URL=<your-supabase-project-url>
SUPABASE_SECRET_KEY=<your-supabase-secret-key>
TAVILY_API_KEY=<your-tavily-api-key>
OPENROUTER_API_KEY=<your-openrouter-api-key>
OPENROUTER_MODEL=<your-openrouter-model>
```

Copy `packages/db/.env.example` to `packages/db/.env` and set `DATABASE_URL` there to the same PostgreSQL connection string. Create an empty database first; Scoutly uses PostgreSQL 15 or newer.

In Supabase Auth, allow `http://localhost:3000/chat` as a redirect URL. Keep your secret keys in local environment files—never commit them.

### 3. Initialize the database

From the repository root:

```bash
cd packages/db
bun x prisma db init
cd ../..
```

Run this once for a new, empty database.

### 4. Start Scoutly

From the repository root:

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in. The API health check is at [http://localhost:8000/health](http://localhost:8000/health).

## Workspace map

| Path           | What’s there                            |
| -------------- | --------------------------------------- |
| `apps/web`     | Scoutly website and chat                |
| `apps/backend` | Authenticated chat and research API     |
| `packages/db`  | PostgreSQL data contract and migrations |
| `packages/ui`  | Shared UI components and styles         |

## Useful commands

Run these from the repository root:

```bash
bun run build
bun run lint
bun run typecheck
```
