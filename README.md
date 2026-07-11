# 🏢 Workspace Hub

> A real-time collaborative workspace assistant built with Hono, SQLite, and Server-Sent Events — deployed on Val Town.

## What It Does

Workspace Hub is a lightweight web app where team members can:
- Submit assistance requests and track their status (`pending` → `in_progress` → `resolved`)
- Chat in a shared real-time message room
- See live updates without refreshing the page

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Val Town](https://val.town) (serverless TypeScript) |
| Framework | [Hono](https://hono.dev) v4 |
| Database | SQLite (via `esm.town/v/std/sqlite`) |
| Real-time | Server-Sent Events (SSE) |
| Language | TypeScript |
| Frontend | Vanilla HTML/CSS/JS (single file) |

## Architecture

```
index.html (frontend)
    ↕ HTTP requests
main.ts (Hono router)
    ↕ SQL queries
SQLite (Val Town managed DB)
    ↓ SSE push
Connected browsers (real-time updates)
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Serve frontend |
| GET | `/requests` | Get all assistance requests |
| POST | `/requests` | Submit a new request |
| PATCH | `/requests/:id/status` | Update request status |
| GET | `/chat` | Get chat messages |
| POST | `/chat` | Send a chat message |
| GET | `/stream` | SSE stream for real-time updates |

## Database Schema

```sql
-- Assistance requests
CREATE TABLE assistance_requests (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  request    TEXT    NOT NULL,
  status     TEXT    NOT NULL DEFAULT 'pending',
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Real-time chat
CREATE TABLE chat_messages (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  username     TEXT    NOT NULL,
  message_text TEXT    NOT NULL,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
```

## Validation

Input is validated in `types.ts` before hitting the database:
- Requests: non-empty, max 500 characters
- Chat messages: non-empty username + message, max 200 characters each
- Returns structured `ValidationResult` with `{ valid, error?, sanitized? }`

## Running Locally

This project is designed for [Val Town](https://val.town). To run it:

1. Create a free Val Town account
2. Import `main.ts` and `types.ts` as vals
3. Link `index.html` as a static serve val
4. The SQLite database is provisioned automatically

---

*Built as part of the Holberton GenAI Program*
