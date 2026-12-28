import { server } from "../constants/constants";
import { UserType } from "../types/types";

const attempt = async (): Promise<UserType | null> => {
	const res = await fetch(`${server}/api/v1/user/my`, {
		credentials: "include",
		signal: AbortSignal.timeout(15_000),
	});
	if (res.status >= 500) throw new Error("Server error");
	return res.ok ? (await res.json()).user : null;
};

/** The logged in user, or null. Tries once more if the network or server fails. */
export const fetchCurrentUser = () =>
	attempt()
		.catch(attempt)
		.catch(() => null);
