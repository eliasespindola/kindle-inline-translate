import { deepl } from "./deepl.ts";
import { google } from "./google.ts";
import { openai } from "./openai.ts";
import type { TranslationProvider } from "./types.ts";

// The provider registry. To add a provider, write src/providers/<id>.ts and list it here.
// The first entry is the default.
export const PROVIDERS: readonly TranslationProvider[] = [google, deepl, openai];

export const getProvider = (id: string): TranslationProvider =>
  PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];

// Throws a message for the user when a required field (an API key) is not filled in.
export const assertConfigured = (provider: TranslationProvider, config: Record<string, string>) => {
  const missing = provider.fields.filter((f) => f.required && !config[f.key]?.trim());
  if (missing.length) {
    throw new Error(
      `Configure ${missing.map((f) => f.label).join(", ")} do ${provider.label} nas opções da extensão.`,
    );
  }
};
