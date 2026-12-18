import { TARGET_LANGUAGES } from "../shared/languages.ts";
import { fetchJson, type TranslationProvider } from "./types.ts";

interface ChatResponse {
  choices: Array<{ message: { content: string | null } }>;
}

const DEFAULT_MODEL = "gpt-4o-mini";

export const openai: TranslationProvider = {
  id: "openai",
  label: "ChatGPT (OpenAI)",
  fields: [
    { key: "apiKey", label: "Chave da API", type: "password", required: true, placeholder: "sk-..." },
    { key: "model", label: "Modelo", type: "text", placeholder: DEFAULT_MODEL },
  ],
  hosts: ["https://api.openai.com/*"],
  async translate({ text, targetLang }, { apiKey, model }) {
    const language = `${TARGET_LANGUAGES[targetLang] ?? targetLang} (${targetLang})`;
    const data = await fetchJson<ChatResponse>(this.label, "https://api.openai.com/v1/chat/completions", {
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
