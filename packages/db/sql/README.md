# Scoutly Database SQL

This directory contains custom PostgreSQL functions, triggers, and data synchronization scripts required by Scoutly.

These scripts extend the database functionality managed by Prisma and integrate Supabase Authentication with Scoutly's application database.

## Setup

When configuring a new Supabase project:

1. Configure the PostgreSQL database connection.
2. Apply the Prisma schema and database migrations.
3. Open the Supabase SQL Editor.
4. Execute `001_auth_user_provisioning.sql`.
5. Execute `002_backfill_auth_users.sql` if existing authentication users need to be synchronized.

## SQL Scripts

| File                             | Purpose                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| `001_auth_user_provisioning.sql` | Automatically creates Scoutly users when new Google or GitHub OAuth accounts are registered. |
| `002_backfill_auth_users.sql`    | Synchronizes existing Supabase Auth users with the Scoutly User table.                       |

## Authentication Architecture

- Supabase Auth manages authentication and OAuth identities.
- Prisma manages Scoutly's application data.
- PostgreSQL triggers automatically provision application users.
- Express middleware verifies access tokens.
- The `supabaseAuthId` field uniquely maps authentication users to Scoutly users.

## Important

These SQL scripts are executed manually through the Supabase SQL Editor. They are not automatically applied by Prisma migrations.

The Prisma User table and its required constraints must exist before executing these scripts.

Do not store database credentials, API keys, access tokens, or other secrets in this directory.
