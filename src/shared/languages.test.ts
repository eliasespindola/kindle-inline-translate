import assert from "node:assert/strict";
import { it } from "node:test";
import { FALLBACK_OCR_LANG, ocrLangForBook } from "./languages.ts";

it("maps book languages to Tesseract models", () => {
  assert.equal(ocrLangForBook("de"), "deu");
  assert.equal(ocrLangForBook("pt-BR"), "por");
  assert.equal(ocrLangForBook("zh-Hant"), "chi_tra");
  assert.equal(ocrLangForBook("zh"), "chi_sim");
  assert.equal(ocrLangForBook("sr-Latn"), "srp_latn");
  assert.equal(ocrLangForBook("deu"), "deu");
  assert.equal(ocrLangForBook("xx"), FALLBACK_OCR_LANG);
  assert.equal(ocrLangForBook(undefined), FALLBACK_OCR_LANG);
});
