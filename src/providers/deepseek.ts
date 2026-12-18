import { TARGET_LANGUAGES } from "../shared/languages.ts";
import { fetchJson, type TranslationProvider } from "./types.ts";

// DeepSeek's API is OpenAI-compatible (https://api-docs.deepseek.com).
// shortcut: thinking mode is left at the API default (on); send the documented "disabled" switch
// once it is confirmed, to make translations faster.

interface ChatResponse {
  choices: Array<{ message: { content: string | null } }>;
}

const DEFAULT_MODEL = "deepseek-flash";

export const deepseek: TranslationProvider = {
  id: "deepseek",
  label: "DeepSeek",
  fields: [
    { key: "apiKey", label: "Chave da API", type: "password", required: true, placeholder: "sk-..." },
    { key: "model", label: "Modelo", type: "text", placeholder: DEFAULT_MODEL },
  ],
  hosts: ["https://api.deepseek.com/*"],
  async translate({ text, targetLang }, { apiKey, model }) {
    const language = `${TARGET_LANGUAGES[targetLang] ?? targetLang} (${targetLang})`;
    const data = await fetchJson<ChatResponse>(this.label, "https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: model || DEFAULT_MODEL,
        messages: [
          {
            role: "system",
            content:
              `Translate the user's text, an excerpt of a book (it may contain OCR errors), into ${language}. ` +
              "Reply with the translation only, no notes or quotes.",
          },
          { role: "user", content: text },
        ],
      }),
    });
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error(`${this.label}: resposta sem tradução`);
    return { text: content };
  },
};
