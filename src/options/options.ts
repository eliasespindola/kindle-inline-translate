import { PROVIDERS, getProvider } from "../providers/index.ts";
import { TARGET_LANGUAGES } from "../shared/languages.ts";
import { loadSettings, saveSettings, type Settings } from "../shared/settings.ts";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = $<HTMLInputElement>("enabled");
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

// One input per field the selected provider declares (API key, model...).
const renderFields = () => {
  const p = getProvider(settings.providerId);
  const config = settings.providerConfig[p.id] ?? {};
  fields.replaceChildren(
    ...p.fields.map((f) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = f.type;
      input.value = config[f.key] ?? "";
      input.placeholder = f.placeholder ?? "";
      input.required = !!f.required;
      input.autocomplete = "off";
      input.addEventListener("change", () =>
        saved({
          providerConfig: { ...settings.providerConfig, [p.id]: { ...config, [f.key]: input.value.trim() } },
        }),
      );
      label.append(`${f.label}${f.required ? " *" : ""}`, input);
      if (f.help) label.append(Object.assign(document.createElement("small"), { textContent: f.help }));
      return label;
    }),
  );
};

const init = async () => {
  settings = await loadSettings();
  provider.append(...PROVIDERS.map((p) => option(p.id, p.label)));
  targetLang.append(...Object.entries(TARGET_LANGUAGES).map(([code, name]) => option(code, name)));
  enabled.checked = settings.enabled;
  provider.value = getProvider(settings.providerId).id;
  targetLang.value = settings.targetLang;
  renderFields();

  enabled.addEventListener("change", () => saved({ enabled: enabled.checked }));
  targetLang.addEventListener("change", () => saved({ targetLang: targetLang.value }));
  provider.addEventListener("change", async () => {
    await saved({ providerId: provider.value });
    renderFields();
  });
};

void init();
