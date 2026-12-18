// User settings. Stored in chrome.storage.local, never .sync: API keys must not leave the
// device through Chrome Sync (see docs/adr/0007-configuracoes-em-storage-local.md).

export type Settings = {
  enabled: boolean;
  providerId: string;
  fallback: boolean; // try the other configured providers when the chosen one fails
  targetLang: string; // BCP 47, see TARGET_LANGUAGES
  // providerId -> field key -> value (API keys, model names...)
  providerConfig: Record<string, Record<string, string>>;
};

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  providerId: "google", // on failure: DeepL, then DeepSeek, if they have a key (docs/adr/0011)
  fallback: true,
  targetLang: "pt-BR",
  providerConfig: {},
};

export const loadSettings = async (): Promise<Settings> => {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored } as Settings;
};

export const saveSettings = (patch: Partial<Settings>): Promise<void> =>
  chrome.storage.local.set(patch);
