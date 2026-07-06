import { env } from "./env.js";

export function json(data: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(init.headers || {})
    }
  });
}

export function methodNotAllowed() {
  return json({ error: "Method not allowed" }, { status: 405 });
}

export async function requireAccessCode(req: Request) {
  const expected = env("APP_ACCESS_CODE", false);
  if (!expected) return;

  const actual = req.headers.get("X-App-Access-Code") || "";
  if (actual !== expected) {
    throw new Response(JSON.stringify({ error: "Invalid access code" }), {
      status: 401,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }
}
