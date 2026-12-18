import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, describe, it, mock } from "node:test";
import { DEFAULT_SETTINGS, type Settings } from "../shared/settings.ts";
import { assertConfigured, getProvider, providerChain, PROVIDERS, translateWithFallback } from "./index.ts";

// Replaces fetch with a canned JSON response and records what the provider sent.
const stubFetch = (body: unknown, status = 200) =>
  mock.method(globalThis, "fetch", async () => new Response(JSON.stringify(body), { status }));

const sentRequest = (fetchMock: ReturnType<typeof stubFetch>) => {
  const [url, init] = fetchMock.mock.calls[0].arguments as [string, RequestInit | undefined];
  return { url: new URL(url), init, body: init?.body ? JSON.parse(String(init.body)) : undefined };
};

afterEach(() => mock.restoreAll());

describe("google", () => {
  it("joins the translated segments and maps pt-BR to pt", async () => {
    const fetchMock = stubFetch([[["Olá, ", "Hello, "], ["mundo", "world"]], null, "en"]);
    const result = await getProvider("google").translate({ text: "Hello, world", targetLang: "pt-BR" }, {});
    assert.deepEqual(result, { text: "Olá, mundo", detectedSourceLang: "en" });
    const { url } = sentRequest(fetchMock);
    assert.equal(url.searchParams.get("tl"), "pt");
    assert.equal(url.searchParams.get("q"), "Hello, world");
  });

  it("reports HTTP errors with the provider name", async () => {
    stubFetch({ error: "rate limited" }, 429);
    await assert.rejects(
      getProvider("google").translate({ text: "x", targetLang: "en" }, {}),
      /Google Translate: HTTP 429/,
    );
  });
});

describe("deepl", () => {
  it("uses the free endpoint for :fx keys and DeepL's language codes", async () => {
    const fetchMock = stubFetch({ translations: [{ text: "Hallo", detected_source_language: "EN" }] });
    const result = await getProvider("deepl").translate({ text: "Hello", targetLang: "zh-CN" }, { apiKey: "k:fx" });
    assert.deepEqual(result, { text: "Hallo", detectedSourceLang: "en" });
    const { url, init, body } = sentRequest(fetchMock);
    assert.equal(url.host, "api-free.deepl.com");
    assert.equal((init?.headers as Record<string, string>).Authorization, "DeepL-Auth-Key k:fx");
    assert.deepEqual(body, { text: ["Hello"], target_lang: "ZH-HANS" });
  });

  it("uses the pro endpoint for other keys", async () => {
    const fetchMock = stubFetch({ translations: [{ text: "Olá" }] });
    await getProvider("deepl").translate({ text: "Hi", targetLang: "pt-BR" }, { apiKey: "pro" });
    const { url, body } = sentRequest(fetchMock);
    assert.equal(url.host, "api.deepl.com");
    assert.equal(body.target_lang, "PT-BR");
  });
});

describe("openai", () => {
  it("sends the text as the user message and returns the reply", async () => {
    const fetchMock = stubFetch({ choices: [{ message: { content: " Olá \n" } }] });
    const result = await getProvider("openai").translate({ text: "Hello", targetLang: "pt-BR" }, { apiKey: "sk" });
    assert.deepEqual(result, { text: "Olá" });
    const { body } = sentRequest(fetchMock);
    assert.equal(body.model, "gpt-4o-mini");
    assert.deepEqual(body.messages[1], { role: "user", content: "Hello" });
    assert.match(body.messages[0].content, /Português \(Brasil\)/);
  });

  it("rejects an empty reply", async () => {
    stubFetch({ choices: [{ message: { content: "" } }] });
    await assert.rejects(getProvider("openai").translate({ text: "x", targetLang: "en" }, { apiKey: "sk" }));
  });
});

describe("registry", () => {
  it("falls back to the first provider for an unknown id", () => {
    assert.equal(getProvider("nope").id, PROVIDERS[0].id);
  });

  it("asks for required fields", () => {
    assert.throws(() => assertConfigured(getProvider("deepl"), {}), /Chave da API/);
    assert.doesNotThrow(() => assertConfigured(getProvider("deepl"), { apiKey: "k" }));
  });

  it("has unique ids", () => {
    assert.equal(new Set(PROVIDERS.map((p) => p.id)).size, PROVIDERS.length);
  });

  it("lists every provider host in the manifest's host_permissions", () => {
    const manifest = JSON.parse(readFileSync("static/manifest.json", "utf8"));
    for (const host of PROVIDERS.flatMap((p) => p.hosts)) {
      assert.ok(manifest.host_permissions.includes(host), `${host} missing from static/manifest.json`);
    }
  });
});

describe("fallback", () => {
  const settings = (patch: Partial<Settings>): Settings => ({ ...DEFAULT_SETTINGS, ...patch });
  const ids = (s: Settings) => providerChain(s).map((p) => p.id);

  it("defaults to DeepL and skips providers without a key", () => {
    assert.deepEqual(ids(settings({})), ["google"]);
    assert.deepEqual(ids(settings({ providerConfig: { deepl: { apiKey: "k:fx" } } })), ["deepl", "google"]);
  });

  it("keeps only the chosen provider with fallback off", () => {
    assert.deepEqual(ids(settings({ fallback: false })), ["deepl"]);
  });

  it("falls back to the next provider when one fails", async () => {
    let call = 0;
    mock.method(globalThis, "fetch", async () =>
      ++call === 1
        ? new Response("quota exceeded", { status: 456 })
        : new Response(JSON.stringify([[["Olá", "Hello"]], null, "en"])),
    );
    const result = await translateWithFallback(settings({ providerConfig: { deepl: { apiKey: "k:fx" } } }), "Hello");
    assert.equal(result.provider.id, "google");
    assert.equal(result.fellBack, true);
    assert.equal(result.text, "Olá");
  });

  it("reports every failure when the whole chain fails", async () => {
    stubFetch({}, 500);
    await assert.rejects(
      translateWithFallback(settings({ providerConfig: { deepl: { apiKey: "k:fx" } } }), "Hello"),
      /DeepL: HTTP 500[\s\S]*Google Translate: HTTP 500/,
    );
  });

  it("asks for the key when fallback is off and the provider has none", async () => {
    await assert.rejects(translateWithFallback(settings({ fallback: false }), "Hello"), /Chave da API do DeepL/);
  });
});
