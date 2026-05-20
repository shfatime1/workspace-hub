import { Hono } from "npm:hono@4";
import { sqlite } from "https://esm.town/v/std/sqlite";
import { parseVal, serveFile } from "https://esm.town/v/std/utils/index.ts";
import { validateChatMessage, validateRequest } from "./types.ts";
import type { AssistanceRequest, ChatMessage } from "./types.ts";

const app = new Hono();

app.onError((err) => Promise.reject(err));

// ── MƏLUMAT BAZASI SCHEMA ──────────────────────────────────
// Köhnə Sorğular Cədvəli
await sqlite.execute(`
  CREATE TABLE IF NOT EXISTS assistance_requests (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    request    TEXT    NOT NULL,
    status     TEXT    NOT NULL DEFAULT 'pending',
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
  )
`);

// YENİ: Çat Mesajları Cədvəli
await sqlite.execute(`
  CREATE TABLE IF NOT EXISTS chat_messages (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT    NOT NULL,
    message_text TEXT    NOT NULL,
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
  )
`);

// Miqrasiya yoxlanışı (status sütunu üçün)
const cols = await sqlite.execute(`PRAGMA table_info(assistance_requests)`);
const colNames = cols.rows.map((r: any) => r[1] ?? r.name);
if (!colNames.includes("status")) {
  await sqlite.execute(
    `ALTER TABLE assistance_requests ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'`,
  );
}

// ── MARŞRUTLAR (ROUTES) ─────────────────────────────────────

app.get("/", (c) => serveFile("./index.html", import.meta.url));
app.get("/source", (c) => c.redirect(parseVal(import.meta.url).links.self.val));

// === ASSISTANCE REQUESTS API ===
app.get("/api/requests", async (c) => {
  const result = await sqlite.execute(
    "SELECT id, request, status, created_at FROM assistance_requests ORDER BY id DESC",
  );
  const requests: AssistanceRequest[] = result.rows.map((row: any) => ({
    id: row[0] ?? row.id,
    text: row[1] ?? row.request,
    status: row[2] ?? row.status ?? "pending",
    created_at: row[3] ?? row.created_at,
  }));
  return c.json(requests);
});

app.post("/api/requests", async (c) => {
  let body: any;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }

  const validation = validateRequest(body?.request);
  if (!validation.valid) return c.json({ error: validation.error }, 400);

  const result = await sqlite.execute({
    sql: `INSERT INTO assistance_requests (request) VALUES (?)`,
    args: [validation.sanitized!],
  });

  return c.json({
    id: Number(result.lastInsertRowid),
    text: validation.sanitized!,
    status: "pending",
    created_at: new Date().toISOString(),
  }, 201);
});

app.delete("/api/requests/:id", async (c) => {
  const id = Number(c.req.param("id"));
  await sqlite.execute({
    sql: "DELETE FROM assistance_requests WHERE id = ?",
    args: [id],
  });
  return c.json({ ok: true });
});

// === YENİ: REAL-TIME CHAT API ===
// Bütün mesajları ardıcıl oxumaq (Artan ID ilə)
app.get("/api/chat", async (c) => {
  const result = await sqlite.execute(
    "SELECT id, username, message_text, created_at FROM chat_messages ORDER BY id ASC",
  );
  const messages: ChatMessage[] = result.rows.map((row: any) => ({
    id: row[0],
    username: row[1],
    message_text: row[2],
    created_at: row[3],
  }));
  return c.json(messages);
});

// Yeni çat mesajı qəbulu
app.post("/api/chat", async (c) => {
  let body: any;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }

  const validation = validateChatMessage(body?.username, body?.message);
  if (!validation.valid) return c.json({ error: validation.error }, 400);

  await sqlite.execute({
    sql: `INSERT INTO chat_messages (username, message_text) VALUES (?, ?)`,
    args: [body.username.trim(), validation.sanitized!],
  });

  return c.json({ success: true }, 201);
});

export default app.fetch;