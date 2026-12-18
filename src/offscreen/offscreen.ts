// Offscreen document: runs Tesseract, which needs Web Workers and WASM that a MV3 service
// worker can't host (see docs/adr/0003-ocr-com-tesseract-em-offscreen.md).
import { createWorker, type Worker } from "tesseract.js";
import { errorMessage, type OcrResponse, type OffscreenMessage, type Rect } from "../shared/messages.ts";

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // free the worker's memory when the user stops reading
const MIN_CONFIDENCE = 60;

let worker: { lang: string; ready: Promise<Worker> } | null = null;
let idleTimer: ReturnType<typeof setTimeout> | undefined;

const terminate = () => {
  worker?.ready.then((w) => w.terminate()).catch(() => undefined);
  worker = null;
};

const getWorker = (lang: string): Promise<Worker> => {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(terminate, IDLE_TIMEOUT_MS);
  if (worker?.lang !== lang) {
    terminate();
    // shortcut: traineddata comes from the jsdelivr CDN (cached in IndexedDB), bundle it for offline use
    worker = {
      lang,
      ready: createWorker(lang, undefined, {
        workerPath: chrome.runtime.getURL("lib/tesseract/worker.min.js"),
        corePath: chrome.runtime.getURL("lib/tesseract-core/"),
        workerBlobURL: false,
      }),
    };
    worker.ready.catch(() => (worker = null)); // let the next request retry
  }
  return worker.ready;
};

const recognize = async ({ dataUrl, columns, lang }: OffscreenMessage): Promise<OcrResponse> => {
  const w = await getWorker(lang);
  // Kindle pages may have two columns: read each one so lines don't interleave.
  const rects: (Rect | undefined)[] = columns.length ? columns : [undefined];
  const parts: string[] = [];
  for (const rectangle of rects) {
    const { data } = await w.recognize(dataUrl, rectangle ? { rectangle } : {});
    if (data.text.trim() && data.confidence >= MIN_CONFIDENCE) parts.push(data.text);
  }
  const text = parts.join(" ").replace(/\s*\n\s*/g, " ").trim();
  return text ? { ok: true, text } : { ok: false, error: "Não foi possível reconhecer o texto selecionado." };
};

chrome.runtime.onMessage.addListener((msg: OffscreenMessage, _sender, sendResponse) => {
  if (msg.target !== "offscreen" || msg.type !== "ocr") return false;
  recognize(msg).then(sendResponse, (e) => sendResponse({ ok: false, error: `OCR: ${errorMessage(e)}` }));
  return true;
});
