import { defineConfig, devices } from "@playwright/test";

// Runs against a production build. The API is faked, so no backend is needed.
export default defineConfig({
	testDir: "e2e",
	fullyParallel: true,
	workers: process.env.CI ? 2 : 3,
	retries: process.env.CI ? 1 : 0,
	timeout: 30_000,
	reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
	use: { baseURL: "http://localhost:4173", trace: "retain-on-failure" },
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@every-size/ },
	],
	webServer: {
		command: "npx vite preview --port 4173 --strictPort --outDir dist-e2e",
		url: "http://localhost:4173",
		reuseExistingServer: false,
	},
});
