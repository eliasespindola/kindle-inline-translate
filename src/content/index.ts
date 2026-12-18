// Content script on Kindle Cloud Reader: selection -> OCR -> translation -> popover on the page.
import { ocrLangForBook } from "../shared/languages.ts";
import type { ContentMessage, OcrResponse, TranslateResponse } from "../shared/messages.ts";
import { loadSettings } from "../shared/settings.ts";
import { boundingBox, captureSelection, getBookLang, getContentArea, getSelectedAreas, isKindleWord } from "./kindle.ts";
import { Popover } from "./popover.ts";

const popover = new Popover();
let requestId = 0; // a newer selection makes older results stale

const send = <T>(msg: ContentMessage): Promise<T> => chrome.runtime.sendMessage(msg);

const translateAreas = async (areas: HTMLElement[]) => {
  const id = ++requestId;
  const current = () => id === requestId && popover.host.isConnected;
  const anchor = boundingBox(areas);

  try {
    if (!(await loadSettings()).enabled || id !== requestId) return;
    const capture = captureSelection(areas);
    if (!capture) return;
    popover.show(anchor, { kind: "loading", message: "Reconhecendo o texto…" });

    const ocr = await send<OcrResponse>({ type: "ocr", ...capture, lang: ocrLangForBook(getBookLang()) });
    if (!current()) return;
    if (!ocr.ok) return popover.update({ kind: "error", message: ocr.error });

    popover.update({ kind: "loading", message: "Traduzindo…", original: ocr.text });
    const tr = await send<TranslateResponse>({ type: "translate", text: ocr.text });
    if (!current()) return;
    popover.update(
      tr.ok
        ? { kind: "result", original: ocr.text, translation: tr.text, providerLabel: tr.providerLabel }
        : { kind: "error", message: tr.error, original: ocr.text },
    );
  } catch (e) {
    // the extension was reloaded or updated while the Kindle tab stayed open
    if (id === requestId) {
      popover.show(anchor, { kind: "error", message: "A extensão foi atualizada: recarregue a página do Kindle (⌘R)." });
    }
    console.error("[kindle-inline-translate]", e);
  }
};

const inKindlePage = (target: EventTarget | null) =>
  target instanceof Node && !!getContentArea()?.contains(target);

const capture = { capture: true };

document.addEventListener(
  "mousedown",
  (e) => {
    if (!popover.contains(e.target)) {
      requestId++;
      popover.close();
    }
  },
  capture,
);

document.addEventListener(
  "mouseup",
  (e) => {
    if (!inKindlePage(e.target)) return;
    // let Kindle finish drawing its selection spans first
    setTimeout(() => {
      const areas = getSelectedAreas();
      if (areas.length) void translateAreas(areas);
    }, 0);
  },
  capture,
);

// double click on a word: Kindle may not draw a selection, translate the word itself
document.addEventListener(
  "dblclick",
  (e) => {
    if (isKindleWord(e.target) && !getSelectedAreas().length) void translateAreas([e.target]);
  },
  capture,
);

document.addEventListener("keydown", (e) => e.key === "Escape" && popover.close(), capture);
