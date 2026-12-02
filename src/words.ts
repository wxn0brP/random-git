import { btn, errorDiv, languageList, loadingDiv } from "./html";
import { Word } from "./types";
import { CONFIG } from "./vars";

type WordsFile = Record<string, string[]>;

const cache = new Map<string, Word[]>();
const pending = new Map<string, Promise<void>>();

export function getSelectedLanguages() {
	return Array.from(
		languageList.querySelectorAll<HTMLInputElement>(
			'input[type="checkbox"]:checked',
		),
		input => input.value,
	);
}

async function loadLanguage(language: string) {
	if (cache.has(language)) return;

	const running = pending.get(language);
	if (running) return running;

	const request = (async () => {
		const res = await fetch(`${CONFIG.WORDS_DIR}/${language}.json`);
		if (!res.ok) throw new Error(`${language}: ${res.status}`);

		const file = (await res.json()) as WordsFile;
		cache.set(
			language,
			Object.entries(file).flatMap(([category, words]) =>
				words.map(word => ({
					word,
					language,
					category,
					length: word.length,
				})),
			),
		);
	})();

	pending.set(language, request);
	try {
		await request;
	} finally {
		pending.delete(language);
	}
}

export async function loadLanguages(languages: string[]) {
	await Promise.all(languages.map(loadLanguage));
}

export function getLangData(languages = getSelectedLanguages()) {
	return languages.flatMap(language => cache.get(language) ?? []);
}

export async function updateLanguages() {
	btn.disabled = true;
	loadingDiv.style.display = "";
	errorDiv.style.display = "none";

	try {
		const languages = getSelectedLanguages();
		await loadLanguages(languages);
		btn.disabled = languages.length === 0;
	} catch (e) {
		console.error(e);
		errorDiv.innerHTML = `Failed to load words data: ${e.message}`;
		errorDiv.style.display = "";
	} finally {
		loadingDiv.style.display = "none";
	}
}

export async function loadLangData() {
	loadingDiv.style.display = "";
	try {
		const res = await fetch(`${CONFIG.WORDS_DIR}/index.json`);
		if (!res.ok) throw new Error(`words index: ${res.status}`);

		const languages = (await res.json()) as string[];
		languageList.innerHTML = languages
			.map(
				language =>
					`<label><input type="checkbox" value="${language}" checked> ${language}</label>`,
			)
			.join("");

		await updateLanguages();
	} catch (e) {
		console.error(e);
		errorDiv.innerHTML = "Failed to load words data. Please try again later.";
		errorDiv.style.display = "";
		loadingDiv.style.display = "none";
	}
}
