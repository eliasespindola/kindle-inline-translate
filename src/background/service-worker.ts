// MV3 service worker. Chrome stops it when idle, so it keeps no state: it routes OCR to the
// offscreen document and calls the translation provider (see docs/adr/0006).
import { assertConfigured, getProvider } from "../providers/index.ts";
import {
  errorMessage,
  MAX_TEXT_LENGTH,
  type ContentMessage,
  type OcrRequest,
  type OcrResponse,
  type TranslateResponse,
} from "../shared/messages.ts";
import { loadSettings } from "../shared/settings.ts";

const OFFSCREEN_URL = "offscreen.html";
let creatingOffscreen: Promise<void> | null = null; // only one offscreen document may exist

const ensureOffscreenDocument = async () => {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_URL)],
  });
  if (contexts.length) return;
  creatingOffscreen ??= chrome.offscreen
    .createDocument({
      url: OFFSCREEN_URL,
      reasons: [chrome.offscreen.Reason.WORKERS],
      justification: "Run the Tesseract OCR worker on the selected Kindle text",
    })
    .finally(() => (creatingOffscreen = null));
  await creatingOffscreen;
};

const recognize = async (msg: OcrRequest): Promise<OcrResponse> => {
  await ensureOffscreenDocument();
  return chrome.runtime.sendMessage({ ...msg, target: "offscreen" });
};

const translate = async (text: string): Promise<TranslateResponse> => {
  const clean = text.trim().slice(0, MAX_TEXT_LENGTH);
  if (!clean) return { ok: false, error: "Nenhum texto para traduzir." };
  const settings = await loadSettings();
  const provider = getProvider(settings.providerId);
  const config = settings.providerConfig[provider.id] ?? {};
  assertConfigured(provider, config);
  const result = await provider.translate({ text: clean, targetLang: settings.targetLang }, config);
  return { ok: true, providerLabel: provider.label, ...result };
};

chrome.runtime.onMessage.addListener((msg: ContentMessage & { target?: string }, _sender, sendResponse) => {
  if (msg.target === "offscreen") return false; // meant for the offscreen document
  let work: Promise<OcrResponse | TranslateResponse>;
  if (msg.type === "ocr") work = recognize(msg);
  else if (msg.type === "translate") work = translate(msg.text);
  else return false;
  work.then(sendResponse, (e) => sendResponse({ ok: false, error: errorMessage(e) }));
  return true; // async response
});

// The toolbar icon opens the options page (also reachable from chrome://extensions).
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
