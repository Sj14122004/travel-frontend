import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "node:path";
import { City, Country, State } from "country-state-city";
import { defineConfig, loadEnv, type Plugin } from "vite";

const PUBLIC_PAGES = ["/", "/login", "/how-it-works"];

const states = (country: string) =>
	State.getStatesOfCountry(country).map(({ isoCode, name }) => ({
		code: isoCode,
		name,
		cities: City.getCitiesOfState(country, isoCode).map((city) => city.name),
	}));

/**
 * Splits the 8 MB world city list: country names go in the app, and each
 * country's states and cities become /geo/<code>.json, fetched when needed.
 */
const geoData = (): Plugin => {
	const id = "virtual:countries";
	return {
		name: "geo-data",
		resolveId: (source) => (source === id ? `\0${id}` : undefined),
		load(source) {
			if (source !== `\0${id}`) return;
			const countries = Country.getAllCountries().map(({ isoCode, name }) => ({
				code: isoCode,
				name,
			}));
			return `export default ${JSON.stringify(countries)}`;
		},
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				const code = /^\/geo\/([A-Z]{2})\.json$/.exec(req.url ?? "")?.[1];
				if (!code) return next();
				res.setHeader("Content-Type", "application/json");
				res.end(JSON.stringify(states(code)));
			});
		},
		generateBundle() {
			for (const { isoCode } of Country.getAllCountries()) {
				this.emitFile({
					type: "asset",
					fileName: `geo/${isoCode}.json`,
					source: JSON.stringify(states(isoCode)),
				});
			}
		},
	};
};

/**
 * Social networks and some search engines read the HTML without running
 * JavaScript, so each public page gets its own copy with its own tags.
 */
const seoFiles = (siteUrl: string): Plugin => {
	let outDir = "dist";
	return {
		name: "seo-files",
		apply: "build",
		configResolved(config) {
			outDir = path.resolve(config.root, config.build.outDir);
		},
		closeBundle() {
			const file = path.join(outDir, "index.html");
			if (!fs.existsSync(file)) return;
			const template = fs.readFileSync(file, "utf8");
			const pages: Record<string, { title: string; description: string }> =
				JSON.parse(
					fs.readFileSync(path.resolve(__dirname, "src/constants/seo.json"), "utf8")
				);
			const escape = (value: string) =>
				value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

			for (const page of PUBLIC_PAGES) {
				const { title, description } = pages[page];
				const tags = [
					`<title>${escape(title)}</title>`,
					...[
						["name", "description", description],
						["property", "og:type", "website"],
						["property", "og:site_name", "Travel Link"],
						["property", "og:title", title],
						["property", "og:description", description],
						["name", "twitter:card", "summary_large_image"],
						["name", "twitter:title", title],
						["name", "twitter:description", description],
						...(siteUrl
							? [
									["property", "og:url", siteUrl + page],
									["property", "og:image", `${siteUrl}/social-preview.jpg`],
									["name", "twitter:image", `${siteUrl}/social-preview.jpg`],
							  ]
							: []),
					].map(
						([kind, key, content]) =>
							`<meta data-rh="true" ${kind}="${key}" content="${escape(content)}" />`
					),
					...(siteUrl
						? [`<link data-rh="true" rel="canonical" href="${siteUrl}${page}" />`]
						: []),
				].join("\n\t\t");
				const target =
					page === "/" ? file : path.join(outDir, page, "index.html");
				fs.mkdirSync(path.dirname(target), { recursive: true });
				fs.writeFileSync(target, template.replace(/<title>.*?<\/title>/, () => tags));
			}

			const robots = [
				"User-agent: *",
				...["explore", "search", "profile", "notifications", "chat", "guide", "verify", "reset-password", "forgot-password"].map(
					(page) => `Disallow: /${page}`
				),
				"Allow: /",
			];
			if (siteUrl) {
				robots.push("", `Sitemap: ${siteUrl}/sitemap.xml`);
				fs.writeFileSync(
					path.join(outDir, "sitemap.xml"),
					`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_PAGES.map(
						(page) => `\t<url><loc>${siteUrl}${page}</loc></url>`
					).join("\n")}\n</urlset>\n`
				);
			} else {
				this.warn("VITE_SITE_URL is not set: skipping sitemap.xml and canonical links");
			}
			fs.writeFileSync(path.join(outDir, "robots.txt"), robots.join("\n") + "\n");
		},
	};
};

const previewHeaders = () => {
	const { headers } = JSON.parse(
		fs.readFileSync(path.resolve(__dirname, "vercel.json"), "utf8")
	) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
	const site = headers.find(({ source }) => source === "/(.*)")!.headers;
	return Object.fromEntries(
		site
			.filter(({ key }) => key !== "Strict-Transport-Security")
			.map(({ key, value }) => [
				key,
				// Local servers use http
				value
					.replace("; upgrade-insecure-requests", "")
					.replace("connect-src 'self'", "connect-src 'self' http://localhost:* ws://localhost:*"),
			])
	);
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const domain = env.VERCEL_PROJECT_PRODUCTION_URL;
	const siteUrl = (
		env.VITE_SITE_URL || (domain ? `https://${domain}` : "")
	).replace(/\/$/, "");

	return {
		plugins: [react(), geoData(), seoFiles(siteUrl)],
		// `vite preview` sends the same security headers as Vercel, so a policy that
		// would break the live site breaks the tests first.
		preview: { headers: previewHeaders() },
		define: { __SITE_URL__: JSON.stringify(siteUrl) },
		build: {
			rollupOptions: {
				output: {
					// These change rarely, so browsers keep them between our releases.
					manualChunks: {
						react: ["react", "react-dom", "react-router-dom"],
						state: ["@reduxjs/toolkit", "@reduxjs/toolkit/query/react", "react-redux"],
					},
				},
			},
		},
	};
});
