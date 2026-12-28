const defaultLocale = 'en-US';
const supportedLocales = [defaultLocale, "es-ES"];
let locale = Intl.DateTimeFormat.supportedLocalesOf(supportedLocales, {
  localeMatcher: "best fit",
})[0] ?? defaultLocale;
const MESSAGES = {
  'en-US': {
    'context-menu-delete': 'Delete',
    'feature-heading': 'Heading',
    'feature-circle': 'Circle',
    'button-reset': 'Reset',

    'link-examples': 'Examples',
    'title-examples': 'Examples',
    'example-two-bearings': 'Two bearings',
  },
  'es-ES': {
    'context-menu-delete': 'Borrar',
    'feature-heading': 'Rumbo',
    'feature-circle': 'Circulo',
    'button-reset': 'Reiniciar',

    'title-examples': 'Ejemplos',
    'link-examples': 'Ejemplos',
    'example-two-bearings': 'Dos demoras',
  },
};

function formatMessage(template, params = {}) {
  return template.replace(/\{(\w+)\}/g, (_, key) => params[key] ?? `{${key}}`);
}

export default function applyTranslations(root = document) {
  const baseLang = locale.split("-")[0];
  const dict = MESSAGES[locale]
    ?? Object.entries(MESSAGES).find(([k]) => k.startsWith(baseLang + "-"))?.[1]
    ?? MESSAGES[defaultLocale];

  root.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const raw = dict[key] ?? MESSAGES[defaultLocale][key];
    if (raw == null) return;

    const params = el.dataset.i18nParams ? JSON.parse(el.dataset.i18nParams) : {};
    el.textContent = formatMessage(raw, params);
  });

  document.documentElement.lang = locale;
}
