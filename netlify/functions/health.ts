import type { Config, Context } from "@netlify/functions";
import { json } from "./_shared/http.js";
import { supabaseAdmin } from "./_shared/supabase.js";
import { workspaceId } from "./_shared/env.js";

export default async (_req: Request, _context: Context) => {
  try {
    const supabase = supabaseAdmin();
    const { error } = await supabase
      .from("ledger_states")
      .select("workspace_id", { count: "exact", head: true })
      .limit(1);

    if (error) throw error;
    return json({ ok: true, workspace_id: workspaceId() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Health check failed";
    return json({ ok: false, error: message }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/health",
  method: ["GET"]
};

