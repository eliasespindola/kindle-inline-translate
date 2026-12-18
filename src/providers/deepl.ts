import { fetchJson, type TranslationProvider } from "./types.ts";

interface DeepLResponse {
  translations: Array<{ text: string; detected_source_language?: string }>;
}

const DEEPL_LANGS: Record<string, string> = {
  en: "EN-US",
  "zh-CN": "ZH-HANS",
  "zh-TW": "ZH-HANT",
};
const toDeepLLang = (lang: string) => DEEPL_LANGS[lang] ?? lang.toUpperCase();

export const deepl: TranslationProvider = {
  id: "deepl",
  label: "DeepL",
  fields: [
    {
      key: "apiKey",
      label: "Chave da API",
      type: "password",
      required: true,
      help: "Chaves do plano Free terminam em \":fx\" e usam api-free.deepl.com automaticamente.",
    },
  ],
  hosts: ["https://api-free.deepl.com/*", "https://api.deepl.com/*"],
  async translate({ text, targetLang }, { apiKey }) {
    const host = apiKey.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
    const data = await fetchJson<DeepLResponse>(this.label, `https://${host}/v2/translate`, {
      method: "POST",
      headers: { Authorization: `DeepL-Auth-Key ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: [text], target_lang: toDeepLLang(targetLang) }),
    });
    const [first] = data.translations ?? [];
    if (!first) throw new Error(`${this.label}: resposta sem tradução`);
    return { text: first.text, detectedSourceLang: first.detected_source_language?.toLowerCase() };
  },
};
