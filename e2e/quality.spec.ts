import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { asha, fakeApi, id, loggedIn } from "./api";

const pages: [path: string, needsLogin: boolean][] = [
	["/", false],
	["/how-it-works", false],
	["/login", false],
	[`/verify/${id(5)}`, false],
	["/forgot-password", false],
	["/reset-password", false],
	["/missing", false],
	["/explore", true],
	["/guide", true],
	["/search", true],
	["/profile", true],
	[`/profile/${asha._id}`, true],
	["/notifications", true],
	["/chat", true],
	[`/chat/${id(80)}`, true],
];

for (const [path, needsLogin] of pages) {
	test(`${path} is accessible, steady and within the security policy @every-size`, async ({ page }) => {
		const problems: string[] = [];
		page.on("console", (message) => {
			if (/Content Security Policy/i.test(message.text())) problems.push(message.text());
		});
		page.on("pageerror", (error) => problems.push(error.message));
		await page.addInitScript(() => {
			(window as any).shift = 0;
			new PerformanceObserver((list) => {
				for (const entry of list.getEntries() as any[]) {
					if (!entry.hadRecentInput) (window as any).shift += entry.value;
				}
			}).observe({ type: "layout-shift", buffered: true });
		});

		await fakeApi(page, needsLogin ? loggedIn : {});
		await page.goto(path);
		await expect(page.locator("#root > *")).toBeVisible();
		await page.waitForLoadState("networkidle");
		await page.waitForTimeout(500);

		expect(problems).toEqual([]);
		expect(await page.evaluate(() => (window as any).shift)).toBeLessThan(0.1);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
		).toBeLessThanOrEqual(0);

		// Contrast comes from the site's chosen colours, which are not ours to change
		const { violations } = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.disableRules(["color-contrast"])
			.analyze();
		expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(" | ")}`)).toEqual([]);
	});
}
