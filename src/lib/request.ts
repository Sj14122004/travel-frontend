import { SerializedError } from "@reduxjs/toolkit";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import toast from "react-hot-toast";
import { ErrorResponse } from "../types/apiTypes";

type Result<T> =
	| { data: T; error?: undefined }
	| { data?: undefined; error: FetchBaseQueryError | SerializedError };

export const errorMessage = (
	error: FetchBaseQueryError | SerializedError | undefined,
	fallback = "Something Went Wrong"
) => {
	if (!error || !("status" in error)) return fallback;
	if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR") {
		return "Could not reach the server. Please check your connection and try again.";
	}
	return (error.data as ErrorResponse | undefined)?.message || fallback;
};

/** Shows a loading toast that turns into the result. Returns the data, or undefined on failure. */
export const withToast = async <T extends { message: string }>(
	loading: string,
	request: PromiseLike<Result<T>>,
	fallback?: string
): Promise<T | undefined> => {
	const id = toast.loading(loading);
	const result = await request;
	if (result.data) {
		toast.success(result.data.message, { id });
		return result.data;
	}
	toast.error(errorMessage(result.error, fallback), { id });
	return undefined;
};
