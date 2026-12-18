// Messages between the content script, the service worker and the offscreen document.

// A rectangle on the page image, in CSS pixels (Kindle lays pages out in columns).
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface OcrRequest {
  type: "ocr";
  dataUrl: string;
  columns: Rect[];
  lang: string; // Tesseract model, e.g. "eng"
}

export interface TranslateMessage {
  type: "translate";
  text: string;
}

export type ContentMessage = OcrRequest | TranslateMessage;

// The service worker forwards OCR requests to the offscreen document with this marker.
export type OffscreenMessage = OcrRequest & { target: "offscreen" };

export type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

export type OcrResponse = Result<{ text: string }>;
export type TranslateResponse = Result<{ text: string; providerLabel: string; detectedSourceLang?: string }>;

// Longest text sent to a provider. Kindle selections are short; this guards against runaway OCR.
export const MAX_TEXT_LENGTH = 5000;

export const errorMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));
