import type { Config, Context } from "@netlify/functions";
import { json, methodNotAllowed, requireAccessCode } from "./_shared/http.js";
import { supabaseAdmin } from "./_shared/supabase.js";
import { workspaceId } from "./_shared/env.js";

type LedgerStateBody = {
  data?: unknown;
  clientUpdatedAt?: string;
};

export default async (req: Request, _context: Context) => {
  try {
    await requireAccessCode(req);

    if (req.method === "GET") return getState();
    if (req.method === "PUT") return putState(req);
    return methodNotAllowed();
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Unexpected server error";
    return json({ error: message }, { status: 500 });
  }
};

async function getState() {
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from("ledger_states")
    .select("workspace_id,data,version,updated_at,updated_by")
    .eq("workspace_id", workspaceId())
    .maybeSingle();

  if (error) throw error;
  if (!data) return json({ exists: false, workspace_id: workspaceId() });
  return json({ exists: true, ...data });
}

async function putState(req: Request) {
  const body = (await req.json()) as LedgerStateBody;
  if (!body || typeof body !== "object" || body.data === undefined) {
    return json({ error: "Request body must include data" }, { status: 400 });
  }

  const supabase = supabaseAdmin();
  const updatedBy = req.headers.get("X-Client-Id") || "browser";
  const { data: existing, error: readError } = await supabase
    .from("ledger_states")
    .select("version")
    .eq("workspace_id", workspaceId())
    .maybeSingle();

  if (readError) throw readError;

  const { data, error } = await supabase
    .from("ledger_states")
    .upsert({
      workspace_id: workspaceId(),
      data: body.data,
      version: (existing?.version || 0) + 1,
      client_updated_at: body.clientUpdatedAt || null,
      updated_by: updatedBy
    }, { onConflict: "workspace_id" })
    .select("workspace_id,version,updated_at,updated_by")
    .single();

  if (error) throw error;
  return json({ ok: true, ...data });
}

export const config: Config = {
  path: "/api/state",
  method: ["GET", "PUT"]
};

