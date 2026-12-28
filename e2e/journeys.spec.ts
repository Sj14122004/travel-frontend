import { expect, test } from "@playwright/test";
import { asha, fakeApi, id, loggedIn, me, person } from "./api";

const png = {
	name: "me.png",
	mimeType: "image/png",
	buffer: Buffer.from("iVBORw0KGgo=", "base64"),
};
const failure = { status: 500, body: { message: "Internal Server Error" } };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("a visitor is sent to login, and unknown pages show the 404 page @every-size", async ({ page }) => {
	await fakeApi(page);
	await page.goto("/explore");
	await expect(page).toHaveURL(/\/login$/);
	await page.goto("/no/such/page");
	await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
	await page.getByRole("button", { name: "Go Back Home" }).click();
	await expect(page.getByRole("heading", { name: "Find the perfect partner to travel!" })).toBeVisible();
});

test("sign up checks the form, submits once and leads to verification @every-size", async ({ page }) => {
	const calls = await fakeApi(page, {
		"POST user/register": async () => {
			await wait(300);
			return { status: 201, body: { message: "User registered successfully. Verification email sent.", user: { _id: id(5) } } };
		},
		"PUT user/verify": ({ body }) =>
			body.token === "12345"
				? { body: { message: "User verified successfully. Login to continue" } }
				: { status: 401, body: { message: "Invalid token or token expired" } },
	});
	await page.goto("/login");
	await page.getByLabel("Name").fill("Ravi Kumar");
	await page.getByLabel("Bio").fill("Hiker");
	await page.getByLabel("Email").fill("ravi@travel.example");
	await page.getByLabel("Password").fill("short");
	await page.getByLabel("Date of Birth").fill("1994-02-10");

	const submit = page.getByRole("button", { name: "Sign Up" });
	await submit.click();
	await expect(page.getByText("Please upload a photo")).toBeVisible();
	await page.getByLabel("Upload a photo").setInputFiles(png);
	await submit.click();
	await expect(page.getByText("Password must be at least 8 characters")).toBeVisible();
	await page.getByLabel("Password").fill("Str0ng-password!");
	await submit.click();
	await expect(page.getByText("Please select a city")).toBeVisible();
	await page.getByLabel("City").click();
	await page.getByRole("option").first().click();

	await submit.dblclick();
	await expect(page).toHaveURL(new RegExp(`/verify/${id(5)}$`));
	expect(calls.filter(({ path }) => path === "user/register")).toHaveLength(1);

	await page.getByLabel("Digit 1 of OTP").click();
	await page.keyboard.type("12345");
	await page.getByRole("button", { name: "Verify" }).click();
	await expect(page).toHaveURL(/\/login$/);
});

test("countries load their own states and cities", async ({ page }) => {
	await fakeApi(page);
	await page.goto("/login");
	await page.getByLabel("Country").click();
	await page.getByRole("option", { name: "Nepal" }).click();
	await page.getByLabel("State").click();
	await page.getByRole("option", { name: "Central Region" }).click();
	await page.getByLabel("City").click();
	await expect(page.getByRole("option", { name: "Kathmandu" })).toBeVisible();
});

test("a failed login offers a password reset, a good one opens explore", async ({ page }) => {
	await fakeApi(page, {
		"POST user/login": ({ body }) =>
			body.password === "right-password"
				? { body: { message: "Welcome back Ravi Kumar", user: me } }
				: { status: 400, body: { message: "Invalid email or password" } },
		"POST user/logout": { body: { message: "User logged out successfully" } },
	});
	await page.goto("/login");
	await page.getByRole("button", { name: "Login Instead" }).click();
	await expect(page.getByText("Forgot Password?")).toBeHidden();

	const login = async (password: string) => {
		await page.getByLabel("Email").fill(me.email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Login", exact: true }).click();
	};
	await login("wrong-password");
	await expect(page.getByText("Invalid email or password")).toBeVisible();
	await expect(page.getByRole("button", { name: "Forgot Password?" })).toBeVisible();

	await login("right-password");
	await expect(page).toHaveURL(/\/explore$/);
	await page.getByRole("button", { name: "Logout" }).click();
	await expect(page).toHaveURL(/\/login$/);
});

test("a password can be reset from the emailed link", async ({ page }) => {
	const calls = await fakeApi(page);
	await page.goto("/forgot-password");
	await page.getByLabel("Email").fill(me.email);
	await page.getByRole("button", { name: "Send Reset Link" }).click();
	await expect(page).toHaveURL(/\/login$/);

	const token = "t".repeat(43);
	await page.goto(`/reset-password#${token}`);
	await page.getByLabel("New Password").fill("new-password-1");
	await page.getByLabel("Repeat Password").fill("different");
	await page.getByRole("button", { name: "Save Password" }).click();
	await expect(page.getByRole("alert")).toHaveText("Passwords do not match");
	await page.getByLabel("Repeat Password").fill("new-password-1");
	await page.getByRole("button", { name: "Save Password" }).click();
	await expect(page).toHaveURL(/\/login$/);
	expect(calls.at(-1)).toMatchObject({ path: "user/password/reset", body: { token, password: "new-password-1" } });
});

test("search waits for a pause, loads more on scroll and explains no results", async ({ page }) => {
	const calls = await fakeApi(page, {
		...loggedIn,
		"GET user/search": ({ query }) => {
			if (query.get("destination")) return { body: { users: [], hasMore: false } };
			const n = Number(query.get("page"));
			return {
				body: {
					users: Array.from({ length: 20 }, (_, i) => person(n * 100 + i, `Person${"abcdefghijklmnopqrst"[i]} P`)),
					hasMore: n < 2,
				},
			};
		},
	});
	const searches = () => calls.filter(({ path }) => path === "user/search");
	await page.goto("/search");
	const cards = page.locator('a[href^="/profile/0"]');
	await expect(cards).toHaveCount(20);
	await cards.last().scrollIntoViewIfNeeded();
	await expect(cards).toHaveCount(40);
	expect(searches()).toHaveLength(2);

	await page.getByLabel("Destination").pressSequentially("atlantis", { delay: 40 });
	await expect(page.getByText("No Travellers Found")).toBeVisible();
	expect(searches().slice(2).map(({ query }) => query.get("destination"))).toEqual(["atlantis"]);
});

test("an upvote shows at once and is undone if it fails", async ({ page }) => {
	await fakeApi(page, {
		...loggedIn,
		"PUT user/rating": async () => {
			await wait(800);
			return failure;
		},
	});
	await page.goto(`/profile/${asha._id}`);
	const upvote = page.getByRole("button", { name: "Upvote the profile" });
	await expect(upvote).toHaveAttribute("aria-pressed", "false");
	await upvote.click();
	await expect(upvote).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
	await expect(upvote).toHaveAttribute("aria-pressed", "false");
	await expect(page.getByText("Internal Server Error")).toBeVisible();
});

test("a deleted notification leaves at once and returns if it fails", async ({ page }) => {
	await fakeApi(page, {
		...loggedIn,
		[`DELETE request/${id(61)}`]: async () => {
			await wait(800);
			return failure;
		},
	});
	await page.goto("/notifications");
	const row = page.getByText("Asha upvoted your profile");
	await page.getByRole("button", { name: /^Delete notification/ }).click();
	await expect(row).toBeHidden({ timeout: 500 });
	await expect(row).toBeVisible();
});

test("a friend request can be accepted", async ({ page }) => {
	const calls = await fakeApi(page, loggedIn);
	await page.goto("/notifications");
	await page.getByRole("button", { name: /^Accept/ }).click();
	await expect(page.getByText("Done")).toBeVisible();
	expect(calls.find(({ path }) => path === "request/accept")!.body).toEqual({ requestId: id(60), accept: true });
});

test("failed pages can be retried and the menu keeps working", async ({ page }) => {
	let healthy = false;
	await fakeApi(page, {
		...loggedIn,
		"GET request/unread": failure,
		"GET request/notifications": () => (healthy ? { body: { requests: [], hasMore: false } } : failure),
	});
	await page.goto("/notifications");
	const retry = page.getByRole("button", { name: "Try Again" });
	await expect(retry).toBeVisible({ timeout: 15_000 });
	await expect(page.getByRole("link", { name: "Explore" })).toBeVisible();
	healthy = true;
	await retry.click();
	await expect(page.getByText("No Notifications")).toBeVisible();
});

test("chats open with their messages @every-size", async ({ page }) => {
	await fakeApi(page, loggedIn);
	await page.goto("/chat");
	await page.getByRole("link", { name: /Asha Rao/ }).click();
	await expect(page.getByText("Hi there!")).toBeVisible();
	await expect(page.getByLabel("Message", { exact: true })).toBeEditable();
});
