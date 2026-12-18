// Runs in the page's MAIN world at document_start (ported from motiko/kcr-translate-ext, MIT).
// Kindle renders pages as images and doesn't put the book language in the DOM, but its
// `/renderer/render` response (a TAR archive) holds the book metadata with `"lang":"de"`.
// We read Kindle's own responses and expose the language on <html> for the content script.
import { BOOK_LANG_DATA_KEY } from "./kindle.ts";

const RENDERER_PATH = "/renderer/render";
const LANG_PATTERN = /"lang":"([A-Za-z]{2,3}(?:[-_][A-Za-z0-9]+)*)"/;

let lastAsin: string | null = null;

const readBookLang = async (response: Response, asin: string | null) => {
  if (asin && asin === lastAsin) return; // same book, same metadata
  delete document.documentElement.dataset[BOOK_LANG_DATA_KEY];
  // latin1 maps bytes 1:1, so binary entries in the archive can't break decoding
  const match = new TextDecoder("latin1").decode(await response.arrayBuffer()).match(LANG_PATTERN);
  lastAsin = asin;
  if (match) document.documentElement.dataset[BOOK_LANG_DATA_KEY] = match[1];
};

const originalFetch = window.fetch;
window.fetch = async function (...args: Parameters<typeof fetch>): Promise<Response> {
  const response = await originalFetch.apply(this, args);
  try {
    const [input] = args;
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (url.pathname === RENDERER_PATH && response.ok) {
      readBookLang(response.clone(), url.searchParams.get("asin")).catch(() => undefined);
    }
  } catch {
    // never break Kindle's own request
  }
  return response;
};
