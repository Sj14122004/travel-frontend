/// <reference types="vite/client" />

declare const __SITE_URL__: string;

declare module "virtual:countries" {
	const countries: { code: string; name: string }[];
	export default countries;
}
