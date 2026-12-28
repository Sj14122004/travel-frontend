type Sentry = typeof import("@sentry/react");

const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
let sentry: Promise<Sentry> | undefined;

/** Does nothing, and downloads nothing, until VITE_SENTRY_DSN is set. */
export const startErrorTracking = () => {
	if (!dsn || sentry) return;
	sentry = import("@sentry/react").then((module) => {
		module.init({
			dsn,
			environment: import.meta.env.MODE,
			beforeSend(event) {
				delete event.user;
				// Reset links carry their secret after the #
				if (event.request?.url) event.request.url = event.request.url.split("#")[0];
				return event;
			},
			beforeBreadcrumb: (crumb) =>
				crumb.category === "ui.input" || crumb.category === "navigation"
					? null
					: crumb,
		});
		return module;
	});
	sentry.catch(() => {});
};

export const captureError = (error: unknown) => {
	sentry?.then((module) => module.captureException(error)).catch(() => {});
};
