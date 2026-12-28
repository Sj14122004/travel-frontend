import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

/** The value once it has stopped changing for `delay` ms. */
export const useDebounced = <T>(value: T, delay = 400) => {
	const [settled, setSettled] = useState(value);
	useEffect(() => {
		const timer = setTimeout(() => setSettled(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);
	return settled;
};

/**
 * Put the returned ref on the last item of a list: the next page loads just
 * before it scrolls into view. No extra element, so the layout is untouched.
 */
export const useLoadMore = (
	hasMore: boolean,
	isFetching: boolean,
	loadMore: () => void
) => {
	const observer = useRef<IntersectionObserver>();
	const load = useRef(loadMore);
	load.current = loadMore;

	return useCallback(
		(node: HTMLElement | null) => {
			observer.current?.disconnect();
			if (!node || !hasMore || isFetching) return;
			observer.current = new IntersectionObserver(
				([entry]) => entry.isIntersecting && load.current(),
				{ rootMargin: "300px" }
			);
			observer.current.observe(node);
		},
		[hasMore, isFetching]
	);
};

/** Shows a toast once when something fails, instead of on every render. */
export const useErrorToast = (failed: boolean, message: string) => {
	useEffect(() => {
		if (failed) toast.error(message, { id: message });
	}, [failed, message]);
};
