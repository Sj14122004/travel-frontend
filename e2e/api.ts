import type { Page, Route } from "@playwright/test";

export const id = (n: number) => String(n).padStart(24, "0");
const photo = Buffer.from(
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
	"base64"
);

const hours = (n: number) => new Date(Date.now() - n * 36e5).toISOString();

export const person = (n: number, name: string) => ({
	_id: id(n),
	name,
	avatar: { _id: `a${n}`, url: `https://res.cloudinary.com/demo/image/upload/v1/${n}.png` },
	dob: "1996-03-04T00:00:00.000Z",
	destination: "manali",
	date: "2099-09-01T00:00:00.000Z",
	sex: "female",
	city: "delhi",
	bio: "I love mountains",
	smoking: false,
	alcohol: true,
	isLookingForTraveller: true,
	rating: 12,
});

export const me = { ...person(1, "Ravi Kumar"), email: "ravi@travel.example" };
export const asha = person(10, "Asha Rao");

const notice = (n: number, requestType: string) => ({
	_id: id(n),
	requestType,
	sender: asha,
	receiver: me._id,
	createdAt: hours(n),
	read: false,
});

type Reply = { status?: number; body?: object };
export type Call = { method: string; path: string; query: URLSearchParams; body: any };
type Handler = Reply | ((call: Call) => Reply | Promise<Reply>);

/** Normal answers. Keys are "METHOD path". Tests replace the ones they care about. */
const defaults: Record<string, Handler> = {
	"GET user/my": { status: 401, body: { message: "Please login to access this resource" } },
	"GET user/popular": { body: { users: [asha], hasMore: false } },
	"GET user/search": { body: { users: [asha], hasMore: false } },
	[`GET user/profile/${asha._id}`]: { body: { user: asha } },
	[`GET user/upvoted/${asha._id}`]: { body: { isPresent: false } },
	"GET user/ice-servers": { body: { iceServers: [] } },
	"GET request/friends": { body: { requests: [notice(50, "friend")], hasMore: false } },
	"GET request/notifications": {
		body: { requests: [notice(60, "friend"), notice(61, "upvote")], hasMore: false },
	},
	"GET request/recent": { body: { requests: [{ ...notice(70, "upvote"), receiver: asha, sender: me._id }] } },
	"GET request/unread": { body: { unreadNotifications: 2 } },
	"GET chat/my": {
		body: { chats: [{ _id: id(80), name: asha.name, avatar: [asha.avatar.url], members: [asha._id] }], hasMore: false },
	},
	[`GET chat/${id(80)}`]: {
		body: { chat: { _id: id(80), name: asha.name, avatar: [asha.avatar.url], members: [me._id, asha._id] } },
	},
	[`GET message/${id(80)}`]: {
		body: {
			totalPages: 1,
			messages: [{ _id: id(90), chat: id(80), content: "Hi there!", attachments: [], createdAt: hours(2), sender: { _id: asha._id, name: asha.name } }],
		},
	},
};

/** Fakes the API, and returns the list of calls the page made. */
export const fakeApi = async (page: Page, handlers: Record<string, Handler> = {}) => {
	const calls: Call[] = [];
	const answers = { ...defaults, ...handlers };

	await page.route("**/*", async (route: Route) => {
		const request = route.request();
		const url = new URL(request.url());

		if (url.hostname === "res.cloudinary.com") {
			return route.fulfill({ contentType: "image/png", body: photo });
		}
		if (url.port !== "4999") {
			return url.hostname === "localhost" ? route.continue() : route.abort();
		}

		const headers = {
			"access-control-allow-origin": "http://localhost:4173",
			"access-control-allow-credentials": "true",
			"access-control-allow-headers": "content-type",
			"access-control-allow-methods": "GET,POST,PUT,DELETE",
		};
		if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
		if (url.pathname.startsWith("/socket.io")) return route.abort();

		const path = url.pathname.replace("/api/v1/", "");
		let body: any = null;
		try {
			body = request.postDataJSON();
		} catch {
			// Forms with files are not JSON
		}
		const call = { method: request.method(), path, query: url.searchParams, body };
		calls.push(call);

		const handler = answers[`${call.method} ${path}`] ?? { body: { message: "Done" } };
		const { status = 200, body: reply = {} } =
			typeof handler === "function" ? await handler(call) : handler;
		await route.fulfill({
			status,
			headers,
			contentType: "application/json",
			body: JSON.stringify({ success: status < 400, ...reply }),
		});
	});

	return calls;
};

export const loggedIn = { "GET user/my": { body: { user: me } } };
