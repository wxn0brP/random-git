import { renderHistory, saveToHistory } from "./history";
import {
	btn,
	errorDiv,
	loadingDiv,
	pageInput,
	perPageInput,
	resultDataDiv,
	resultDiv,
} from "./html";
import { CONFIG } from "./vars";
import { getLangData, getSelectedLanguages, loadLanguages } from "./words";

export async function findRandomRepo() {
	btn.disabled = true;
	loadingDiv.style.display = "";
	errorDiv.style.display = "none";
	resultDiv.style.display = "none";
	resultDataDiv.innerHTML = "";

	try {
		const languages = getSelectedLanguages();
		if (!languages.length) throw new Error("Select at least one language");

		await loadLanguages(languages);

		const filtered = getLangData(languages);

		if (!filtered.length) {
			throw new Error(`No words found for "${languages.join(", ")}"`);
		}

		const randomWord = filtered[Math.floor(Math.random() * filtered.length)];

		const url = new URL(CONFIG.GITHUB_API);
		url.searchParams.set("q", randomWord.word);
		url.searchParams.set("per_page", perPageInput.value);
		url.searchParams.set("page", pageInput.value);
		const githubUrl = url.toString();

		const ghRes = await fetch(githubUrl, {
			headers: {
				Accept: "application/vnd.github.v3+json",
			},
		});

		if (ghRes.status === 403) {
			throw new Error("⚠️ Rate limit exceeded. Please try again later.");
		}
		if (!ghRes.ok) throw new Error(`GitHub API: ${ghRes.status}`);

		const ghData = await ghRes.json();

		if (!ghData.items?.length) {
			throw new Error(
				`No results for "${randomWord.word}" on page #${pageInput.value}. Please try again!`,
			);
		}

		qs("#word").innerHTML = randomWord.word;
		qs("#category").innerHTML = randomWord.category || "-";
		qs("#lang").innerHTML = randomWord.language || languages.join(", ");

		ghData.items.forEach((repo: any) => {
			const div = document.createElement("div");
			const numInfo = repo.stargazers_count + repo.forks_count;

			div.innerHTML = `
<a href="${repo.html_url}" target="_blank">${repo.full_name}</a>
${repo.description ? `<p>Description: ${repo.description}</p>` : ""}
${numInfo ? `<p>Stars: ${repo.stargazers_count.toLocaleString()} | Forks: ${repo.forks_count.toLocaleString()}</p>` : ""}
${repo.language ? `<p>Language: ${repo.language}</p>` : ""}
<p>Updated: ${new Date(repo.updated_at).toLocaleDateString()}</p>
`;

			resultDataDiv.appendChild(div);

			saveToHistory(repo.full_name);
		});

		renderHistory();

		resultDiv.style.display = "";
	} catch (err) {
		console.error(err);
		errorDiv.innerHTML = err.message;
		errorDiv.style.display = "";
	} finally {
		loadingDiv.style.display = "none";
		btn.disabled = getSelectedLanguages().length === 0;
	}
}
