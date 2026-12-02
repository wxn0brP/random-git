import "@wxn0brp/flanker-ui/html";

import { btn, guessTabel, languageList } from "./html";
import { findRandomRepo } from "./random";
import { loadLangData, updateLanguages } from "./words";
import { createToggle } from "./toggle";

loadLangData();

btn.addEventListener("click", findRandomRepo);
guessTabel.addEventListener("click", findRandomRepo);
languageList.on("change", () => {
	updateLanguages();
});

const controlsToggler = qs("#toggleControl");
const toggleControls = createToggle(
	controlsToggler,
	qs("#controls"),
	(collapsed: boolean) => {
		guessTabel.style.display = collapsed ? "" : "none";
	},
);
controlsToggler.addEventListener("click", toggleControls);

if (window.innerWidth < 1300) toggleControls();

document.addEventListener("keydown", e => {
	if (e.key === "r") findRandomRepo();

	let num = parseInt(e.key);
	if (!Number.isNaN(num)) {
		num -= 1;
		if (num < 0) num = 9;

		const allLinks =
			document.querySelectorAll<HTMLAnchorElement>("#result-data a");
		const link = allLinks[num];
		if (link) link.click();
	}
});
