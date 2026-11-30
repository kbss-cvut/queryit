import cs from '@query-it/client/i18n/locales/cs.json';
import en from '@query-it/client/i18n/locales/en.json';
import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

export const DEFAULT_LANGUAGE = 'en' as const;

export const SUPPORTED_LANGUAGES = [
	{ code: 'en', label: 'English' },
	{ code: 'cs', label: 'Čeština' },
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]['code'];

export const resources = {
	en: { translation: en },
	cs: { translation: cs },
} satisfies Record<SupportedLanguage, { translation: typeof en }>;

function syncDocumentLang(): void {
	document.documentElement.lang = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;
}

i18n.on('languageChanged', syncDocumentLang);

void i18n
	.use(LanguageDetector)
	.use(initReactI18next)
	.init({
		resources,
		fallbackLng: DEFAULT_LANGUAGE,
		supportedLngs: SUPPORTED_LANGUAGES.map((lang) => lang.code),
		load: 'languageOnly',
		interpolation: {
			escapeValue: false,
		},
		detection: {
			order: ['localStorage', 'navigator'],
			caches: ['localStorage'],
			lookupLocalStorage: 'query_it_lang',
		},
	});

syncDocumentLang();
