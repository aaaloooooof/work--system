declare const Netlify: { env: { get(name: string): string | undefined } };

export function env(name: string, required = true): string {
  const value = globalThis.Netlify?.env?.get(name) ?? process.env[name];
  if (required && !value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value ?? "";
}

export function workspaceId(): string {
  return env("LEDGER_WORKSPACE_ID", false) || "factory-ledger";
}

