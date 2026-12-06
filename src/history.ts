import {
	clearHistoryBtn,
	exportHistoryBtn,
	historyDiv,
	historyPanel,
	toggleHistoryBtn,
} from "./html";
import { createToggle } from "./toggle";

const HISTORY_KEY = "random-git-history";

function getHistory(): string[] {
	try {
		const data = localStorage.getItem(HISTORY_KEY);
		return data ? JSON.parse(data) : [];
	} catch {
		return [];
	}
}

export function saveToHistory(item: string) {
	const history = getHistory();
	history.unshift(item);
	localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function renderHistory() {
	const history = getHistory();
	if (history.length === 0) {
		historyDiv.innerHTML = "<p>No history yet</p>";
		return;
	}
	const data = history.map(
		name =>
			`<li><a href="https://github.com/${name}" target="_blank">${name}</a></li>`,
	);
	historyDiv.innerHTML = `<ul>${data.join("")}</ul>`;
}

function clearHistory() {
	if (!confirm("Clear history?")) return;
	localStorage.removeItem(HISTORY_KEY);
	renderHistory();
}

function exportHistory() {
	const history = getHistory();
	if (history.length === 0) return;

	const blob = new Blob(
		[
			`${history.join("\n")}\n`,
		],
		{
			type: "text/plain;charset=utf-8",
		},
	);
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = "random-git-history.txt";
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}

renderHistory();
clearHistoryBtn.addEventListener("click", clearHistory);
exportHistoryBtn.addEventListener("click", exportHistory);
const toggleHistory = createToggle(toggleHistoryBtn, historyPanel);
toggleHistoryBtn.addEventListener("click", toggleHistory);

if (window.innerWidth < 1300) toggleHistory();
