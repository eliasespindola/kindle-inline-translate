import type { Settings } from "../shared/settings.ts";
import { errorMessage } from "../shared/messages.ts";
import { deepl } from "./deepl.ts";
import { google } from "./google.ts";
import { openai } from "./openai.ts";
import type { TranslateResult, TranslationProvider } from "./types.ts";

// The provider registry. To add a provider, write src/providers/<id>.ts and list it here.
// The order is the fallback order (docs/adr/0009): the first is the default, and the last
// should need no key so there is always something to fall back to.
export const PROVIDERS: readonly TranslationProvider[] = [deepl, openai, google];

export const getProvider = (id: string): TranslationProvider =>
  PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];

const missingFields = (provider: TranslationProvider, config: Record<string, string> = {}) =>
  provider.fields.filter((f) => f.required && !config[f.key]?.trim());

export const isConfigured = (provider: TranslationProvider, config?: Record<string, string>) =>
  missingFields(provider, config).length === 0;

// Throws a message for the user when a required field (an API key) is not filled in.
export const assertConfigured = (provider: TranslationProvider, config: Record<string, string>) => {
  const missing = missingFields(provider, config);
  if (missing.length) {
    throw new Error(
      `Configure ${missing.map((f) => f.label).join(", ")} do ${provider.label} nas opções da extensão.`,
    );
  }
};

// The chosen provider first, then (with fallback on) every other configured one in registry order.
export const providerChain = (settings: Settings): TranslationProvider[] => {
  const primary = getProvider(settings.providerId);
  if (!settings.fallback) return [primary];
  return [primary, ...PROVIDERS.filter((p) => p !== primary)].filter((p) =>
    isConfigured(p, settings.providerConfig[p.id]),
  );
};

export type ChainResult = TranslateResult & { provider: TranslationProvider; fellBack: boolean };

// Tries each provider of the chain until one translates; throws with every reason if none does.
export const translateWithFallback = async (settings: Settings, text: string): Promise<ChainResult> => {
  const primary = getProvider(settings.providerId);
  const chain = providerChain(settings);
  if (!chain.length) assertConfigured(primary, settings.providerConfig[primary.id] ?? {});
  const errors: string[] = [];
  for (const provider of chain) {
    const config = settings.providerConfig[provider.id] ?? {};
    try {
      assertConfigured(provider, config);
      const result = await provider.translate({ text, targetLang: settings.targetLang }, config);
      return { ...result, provider, fellBack: provider !== primary };
    } catch (e) {
      errors.push(errorMessage(e));
    }
  }
  throw new Error(errors.join("\n"));
};
