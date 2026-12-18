import { PROVIDERS, getProvider } from "../providers/index.ts";
import { TARGET_LANGUAGES } from "../shared/languages.ts";
import { loadSettings, saveSettings, type Settings } from "../shared/settings.ts";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = $<HTMLInputElement>("enabled");
const fallback = $<HTMLInputElement>("fallback");
const provider = $<HTMLSelectElement>("provider");
const targetLang = $<HTMLSelectElement>("targetLang");
const fields = $<HTMLDivElement>("providerFields");
const status = $<HTMLParagraphElement>("status");

let settings: Settings;

const saved = async (patch: Partial<Settings>) => {
  settings = { ...settings, ...patch };
  await saveSettings(patch);
  status.textContent = "Salvo.";
  setTimeout(() => (status.textContent = ""), 1500);
};

const option = (value: string, label: string) => new Option(label, value);

// Every provider's fields (API keys, model...), so any of them can serve as a fallback.
const renderFields = () => {
  fields.replaceChildren(
    ...PROVIDERS.filter((p) => p.fields.length).map((p) => {
      const fieldset = document.createElement("fieldset");
      fieldset.append(Object.assign(document.createElement("legend"), { textContent: p.label }));
      for (const f of p.fields) {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = f.type;
        input.value = settings.providerConfig[p.id]?.[f.key] ?? "";
        input.placeholder = f.placeholder ?? "";
        input.autocomplete = "off";
        input.addEventListener("change", () =>
          saved({
            providerConfig: {
              ...settings.providerConfig,
              [p.id]: { ...settings.providerConfig[p.id], [f.key]: input.value.trim() },
            },
          }),
        );
        label.append(f.label, input);
        if (f.help) label.append(Object.assign(document.createElement("small"), { textContent: f.help }));
        fieldset.append(label);
      }
      return fieldset;
    }),
  );
};

const init = async () => {
  settings = await loadSettings();
  provider.append(...PROVIDERS.map((p) => option(p.id, p.label)));
  targetLang.append(...Object.entries(TARGET_LANGUAGES).map(([code, name]) => option(code, name)));
  enabled.checked = settings.enabled;
  fallback.checked = settings.fallback;
  provider.value = getProvider(settings.providerId).id;
  targetLang.value = settings.targetLang;
  renderFields();

  enabled.addEventListener("change", () => saved({ enabled: enabled.checked }));
  targetLang.addEventListener("change", () => saved({ targetLang: targetLang.value }));
  fallback.addEventListener("change", () => saved({ fallback: fallback.checked }));
  provider.addEventListener("change", () => saved({ providerId: provider.value }));
};

void init();
