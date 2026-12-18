import { fetchJson, type TranslationProvider } from "./types.ts";

// Google's public web endpoint (client=gtx): no key needed, but undocumented and rate limited.
// See docs/adr/0005-google-translate-como-provedor-padrao.md.
// shortcut: no official Cloud Translation API key option, add a field + endpoint if gtx gets blocked.

// [[["translated", "original", ...], ...], null, "detected-lang", ...]
type GtxResponse = [Array<[string, ...unknown[]]>, unknown, string?];

const toGoogleLang = (lang: string) => (lang === "pt-BR" ? "pt" : lang);

export const google: TranslationProvider = {
  id: "google",
  label: "Google Translate",
  fields: [],
  hosts: ["https://translate.googleapis.com/*"],
  async translate({ text, targetLang }) {
    const params = new URLSearchParams({ client: "gtx", sl: "auto", tl: toGoogleLang(targetLang), dt: "t", q: text });
    const data = await fetchJson<GtxResponse>(
      this.label,
      `https://translate.googleapis.com/translate_a/single?${params}`,
    );
    if (!Array.isArray(data?.[0])) throw new Error(`${this.label}: resposta inesperada`);
    return {
      text: data[0].map((segment) => segment[0]).join(""),
      detectedSourceLang: data[2],
    };
  },
};
