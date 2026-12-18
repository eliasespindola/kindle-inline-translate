// Target languages offered in the options page, as BCP 47 codes.
// Each provider maps these codes to its own format (see src/providers).
export const TARGET_LANGUAGES: Readonly<Record<string, string>> = {
  "pt-BR": "Português (Brasil)",
  "pt-PT": "Português (Portugal)",
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
  nl: "Nederlands",
  pl: "Polski",
  ru: "Русский",
  uk: "Українська",
  tr: "Türkçe",
  ar: "العربية",
  ja: "日本語",
  ko: "한국어",
  "zh-CN": "中文 (简体)",
  "zh-TW": "中文 (繁體)",
};

// Tesseract model used when the book language is unknown or has no model.
export const FALLBACK_OCR_LANG = "eng";

// BCP 47 primary subtag (as Kindle reports the book language) -> Tesseract model.
// Ported from motiko/kcr-translate-ext (MIT).
const ISO_TO_TESSERACT: Record<string, string> = {
  af: "afr", am: "amh", ar: "ara", as: "asm", az: "aze", be: "bel", bg: "bul", bn: "ben",
  bo: "bod", bs: "bos", ca: "cat", cs: "ces", cy: "cym", da: "dan", de: "deu", dz: "dzo",
  el: "ell", en: "eng", eo: "epo", es: "spa", et: "est", eu: "eus", fa: "fas", fi: "fin",
  fil: "tgl", fr: "fra", ga: "gle", gl: "glg", gu: "guj", he: "heb", hi: "hin", hr: "hrv",
  ht: "hat", hu: "hun", id: "ind", in: "ind", is: "isl", it: "ita", iu: "iku", iw: "heb",
  ja: "jpn", ji: "yid", jv: "jav", ka: "kat", kk: "kaz", km: "khm", kn: "kan", ko: "kor",
  ku: "kur", ky: "kir", la: "lat", lo: "lao", lt: "lit", lv: "lav", mk: "mkd", ml: "mal",
  mr: "mar", ms: "msa", mt: "mlt", my: "mya", nb: "nor", ne: "nep", nl: "nld", nn: "nor",
  no: "nor", or: "ori", pa: "pan", pl: "pol", ps: "pus", pt: "por", ro: "ron", ru: "rus",
  sa: "san", si: "sin", sk: "slk", sl: "slv", sq: "sqi", sr: "srp", sv: "swe", sw: "swa",
  ta: "tam", te: "tel", tg: "tgk", th: "tha", ti: "tir", tl: "tgl", tr: "tur", ug: "uig",
  uk: "ukr", ur: "urd", uz: "uzb", vi: "vie", yi: "yid",
};
const TESSERACT_CODES = new Set(Object.values(ISO_TO_TESSERACT));

// "de", "pt-BR", "zh-Hant" -> Tesseract model name for the book's OCR.
export const ocrLangForBook = (bookLang?: string | null): string => {
  if (!bookLang) return FALLBACK_OCR_LANG;
  const [primary, ...subtags] = bookLang.toLowerCase().split(/[-_]/);
  if (primary === "zh") {
    return subtags.some((s) => ["hant", "tw", "hk", "mo"].includes(s)) ? "chi_tra" : "chi_sim";
  }
  if (primary === "sr" && subtags.includes("latn")) return "srp_latn";
  if (primary in ISO_TO_TESSERACT) return ISO_TO_TESSERACT[primary];
  // some books already use a three-letter code
  return TESSERACT_CODES.has(primary) ? primary : FALLBACK_OCR_LANG;
};
