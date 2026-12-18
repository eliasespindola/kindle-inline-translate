// The contract every translation provider implements.
// See docs/adding-a-provider.md and docs/adr/0004-interface-generica-de-provedores.md.

// A setting the provider needs from the user. The options page renders one input per field.
export interface ProviderField {
  key: string;
  label: string;
  type: "text" | "password";
  required?: boolean;
  placeholder?: string;
  help?: string;
}

export interface TranslateRequest {
  text: string;
  targetLang: string; // BCP 47, one of TARGET_LANGUAGES
}

export interface TranslateResult {
  text: string;
  detectedSourceLang?: string;
}

export interface TranslationProvider {
  id: string; // stable, stored in settings: never rename
  label: string;
  fields: ProviderField[];
  // Every host it calls must be listed in static/manifest.json "host_permissions".
  hosts: string[];
  translate(req: TranslateRequest, config: Record<string, string>): Promise<TranslateResult>;
}

// fetch + JSON with an error message that names the provider and keeps the server's reason.
export const fetchJson = async <T>(providerLabel: string, url: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = (await res.text().catch(() => "")).slice(0, 200);
    throw new Error(`${providerLabel}: HTTP ${res.status}${body ? ` — ${body}` : ""}`);
  }
  return (await res.json()) as T;
};
