import {
	createApi,
	fetchBaseQuery,
	retry,
} from "@reduxjs/toolkit/query/react";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { server } from "../../constants/constants";
import {
	ChatDetailsResponse,
	getFriendRequestsResponse,
	getMessagesResponse,
	getRecentActivityRespone,
	hasUpvotedProfileResponse,
	loginUserInput,
	loginUserResponse,
	myChatsResponse,
	popularTravellersResponse,
	registerUserInput,
	searchTravellersInput,
	sendFriendRequestInput,
	updateTravellerStatusInput,
	verifyUserInput,
} from "../../types/apiTypes";

/**
 * Every call has a timeout. Reads that fail because of the network or a server
 * error are tried twice more; changes are never repeated automatically.
 */
const baseQuery = retry(
	fetchBaseQuery({
		baseUrl: `${server}/api/v1/`,
		credentials: "include",
		timeout: 20_000,
	}),
	{
		retryCondition: (error, _args, { attempt, baseQueryApi }) => {
			const { status } = error as { status?: number | string };
			return (
				baseQueryApi.type === "query" &&
				attempt <= 2 &&
				(status === "FETCH_ERROR" ||
					status === "TIMEOUT_ERROR" ||
					(typeof status === "number" && status >= 500))
			);
		},
	}
);

const UPLOAD_TIMEOUT = 90_000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AppDispatch = ThunkDispatch<any, any, UnknownAction>;

type Page = { hasMore: boolean };

/** Lists load page by page; after a change, every loaded page is refreshed. */
const pages = {
	initialPageParam: 1,
	getNextPageParam: (last: Page, _all: Page[], page: number) =>
		last.hasMore ? page + 1 : undefined,
};

export const api = createApi({
	reducerPath: "api",
	baseQuery,
	tagTypes: ["Travel", "Notification", "Rating", "Upvote", "Chat"],
	endpoints: (builder) => ({
		loginUser: builder.mutation<loginUserResponse, loginUserInput>({
			query: ({ email, password, cloudflareToken }) => ({
				url: "user/login",
				method: "POST",
				body: { email, password, cloudflareToken },
			}),
		}),
		registerUser: builder.mutation<loginUserResponse, registerUserInput>({
			query: ({ formData }) => ({
				url: "user/register",
				method: "POST",
				timeout: UPLOAD_TIMEOUT,
				body: formData,
			}),
		}),
		logoutUser: builder.mutation<Omit<loginUserResponse, "user">, void>({
			query: () => ({
				url: "user/logout",
				method: "POST",
			}),
		}),
		forgotPassword: builder.mutation<
			Omit<loginUserResponse, "user">,
			{ email: string }
		>({
			query: (body) => ({ url: "user/password/forgot", method: "POST", body }),
		}),
		resetPassword: builder.mutation<
			Omit<loginUserResponse, "user">,
			{ token: string; password: string }
		>({
			query: (body) => ({ url: "user/password/reset", method: "PUT", body }),
		}),
		getIceServers: builder.query<{ iceServers: RTCIceServer[] }, void>({
			query: () => "user/ice-servers",
		}),
		verifyUser: builder.mutation<
			Omit<loginUserResponse, "user">,
			verifyUserInput
		>({
			query: ({ id, token }) => ({
				url: "user/verify",
				method: "PUT",
				body: { id, token },
			}),
		}),
		popularTravellers: builder.infiniteQuery<
			popularTravellersResponse,
			void,
			number
		>({
			infiniteQueryOptions: pages,
			query: ({ pageParam }) => ({ url: "user/popular", params: { page: pageParam } }),
			providesTags: ["Upvote"],
		}),
		myProfile: builder.query<Omit<loginUserResponse, "message">, void>({
			query: () => ({
				url: "user/my",
				method: "GET",
			}),
			providesTags: ["Travel"],
		}),
		updateTravellerStatus: builder.mutation<
			Omit<loginUserResponse, "user">,
			updateTravellerStatusInput
		>({
			query: ({ destination, date, explore = false }) => ({
				url: `user/travel`,
				method: "PUT",
				body: {
					destination,
					date,
					explore,
				},
			}),
			invalidatesTags: ["Travel"],
		}),
		getFriendRequests: builder.infiniteQuery<
			getFriendRequestsResponse,
			void,
			number
		>({
			infiniteQueryOptions: pages,
			query: ({ pageParam }) => ({ url: "request/friends", params: { page: pageParam } }),
			providesTags: ["Notification"],
		}),
		getNotifications: builder.infiniteQuery<
			getFriendRequestsResponse,
			void,
			number
		>({
			infiniteQueryOptions: pages,
			query: ({ pageParam }) => ({ url: "request/notifications", params: { page: pageParam } }),
			providesTags: ["Notification"],
		}),
		getRecentActivites: builder.query<getRecentActivityRespone, void>({
			query: () => ({
				url: "request/recent",
				method: "GET",
			}),
			providesTags: ["Notification"],
		}),
		searchTravellers: builder.infiniteQuery<
			popularTravellersResponse,
			searchTravellersInput,
			number
		>({
			infiniteQueryOptions: pages,
			query: ({ queryArg: { age, sex, destination }, pageParam }) => ({
				url: "user/search",
				params: {
					page: pageParam,
					...(age && { age }),
					...(sex && { sex }),
					...(destination && { destination }),
				},
			}),
			providesTags: ["Travel"],
		}),
		getProfile: builder.query<
			Omit<loginUserResponse, "message">,
			{ id: string }
		>({
			query: ({ id }) => ({
				url: `user/profile/${id}`,
				method: "GET",
			}),
		}),
		sendFriendRequest: builder.mutation<
			Omit<loginUserResponse, "user">,
			sendFriendRequestInput
		>({
			query: ({ receiver }) => ({
				url: "request/new",
				method: "POST",
				body: { receiver },
			}),
			invalidatesTags: ["Notification"],
		}),
		hasUpvotedProfile: builder.query<hasUpvotedProfileResponse, { id: string }>(
			{
				query: ({ id }) => ({
					url: `user/upvoted/${id}`,
					method: "GET",
				}),
				providesTags: ["Rating"],
			}
		),
		upvoteProfile: builder.mutation<
			Omit<loginUserResponse, "user">,
			{ id: string }
		>({
			query: ({ id }) => ({
				url: "user/rating",
				method: "PUT",
				body: { id },
			}),
			onQueryStarted: ({ id }, { dispatch, queryFulfilled }) => {
				const change = dispatch(
					api.util.updateQueryData("hasUpvotedProfile", { id }, (draft) => {
						draft.isPresent = !draft.isPresent;
					})
				);
				queryFulfilled.catch(change.undo);
			},
			invalidatesTags: ["Rating", "Upvote", "Notification"],
		}),
		myChats: builder.infiniteQuery<
			myChatsResponse,
			void,
			number
		>({
			infiniteQueryOptions: pages,
			query: ({ pageParam }) => ({ url: "chat/my", params: { page: pageParam } }),
			providesTags: ["Chat"],
		}),
		acceptRequest: builder.mutation<
			Omit<loginUserResponse, "user">,
			{ requestId: string; accept: boolean }
		>({
			query: ({ requestId, accept }) => ({
				url: "request/accept",
				method: "PUT",
				body: { requestId, accept },
			}),
			onQueryStarted: ({ requestId }, { dispatch, queryFulfilled }) => {
				const undo = removeRequest(dispatch, requestId);
				queryFulfilled.catch(undo);
			},
			invalidatesTags: ["Chat", "Notification"],
		}),
		deleteNotification: builder.mutation<
			Omit<loginUserResponse, "user">,
			{ id: string }
		>({
			query: ({ id }) => ({
				url: `request/${id}`,
				method: "DELETE",
			}),
			onQueryStarted: ({ id }, { dispatch, queryFulfilled }) => {
				const undo = removeRequest(dispatch, id);
				queryFulfilled.catch(undo);
			},
			invalidatesTags: ["Notification"],
		}),
		getChatDetails: builder.query<
			ChatDetailsResponse,
			{ chatId: string; skip: boolean }
		>({
			query: ({ chatId }) => ({
				url: `chat/${chatId}`,
				method: "GET",
			}),
			providesTags: ["Chat"],
		}),
		getMessages: builder.query<
			getMessagesResponse,
			{ chatId: string; page?: number }
		>({
			query: ({ chatId, page }) => ({
				url: `message/${chatId}?page=${page}`,
				method: "GET",
			}),
			keepUnusedDataFor: 0,
		}),
		sendAttachment: builder.mutation<Omit<loginUserResponse, "user">, FormData>(
			{
				query: (formData) => ({
					url: "message/attachments",
					method: "POST",
					timeout: UPLOAD_TIMEOUT,
					body: formData,
				}),
				invalidatesTags: ["Chat"],
			}
		),
		markAsRead: builder.mutation<Omit<loginUserResponse, "user">, void>({
			query: () => ({
				url: `request/read`,
				method: "PUT",
			}),
			onQueryStarted: (_arg, { dispatch, queryFulfilled }) => {
				const changes = [
					dispatch(
						api.util.updateQueryData("getNotifications", undefined, (draft) => {
							for (const page of draft.pages)
								for (const request of page.requests) request.read = true;
						})
					),
					dispatch(
						api.util.updateQueryData("getUnreadCount", undefined, (draft) => {
							draft.unreadNotifications = 0;
						})
					),
				];
				queryFulfilled.catch(() => changes.forEach((change) => change.undo()));
			},
			invalidatesTags: ["Notification"],
		}),
		getUnreadCount: builder.query<
			{ success: boolean; unreadNotifications: number },
			void
		>({
			query: () => ({
				url: `request/unread`,
				method: "GET",
			}),
			providesTags: ["Notification"],
		}),
	}),
});

/** Takes a request out of both lists straight away. Returns a way to put it back. */
const removeRequest = (dispatch: AppDispatch, id: string) => {
	const changes = (["getNotifications", "getFriendRequests"] as const).map(
		(list) =>
			dispatch(
				api.util.updateQueryData(list, undefined, (draft) => {
					for (const page of draft.pages) {
						page.requests = page.requests.filter(({ _id }) => _id !== id);
					}
				})
			)
	);
	return () => changes.forEach((change) => change.undo());
};

export const {
	useLoginUserMutation,
	useRegisterUserMutation,
	useLogoutUserMutation,
	useForgotPasswordMutation,
	useResetPasswordMutation,
	useGetIceServersQuery,
	useVerifyUserMutation,
	useMyProfileQuery,
	useUpdateTravellerStatusMutation,
	useGetFriendRequestsInfiniteQuery,
	useGetNotificationsInfiniteQuery,
	useGetRecentActivitesQuery,
	usePopularTravellersInfiniteQuery,
	useSearchTravellersInfiniteQuery,
	useGetProfileQuery,
	useSendFriendRequestMutation,
	useHasUpvotedProfileQuery,
	useUpvoteProfileMutation,
	useMyChatsInfiniteQuery,
	useAcceptRequestMutation,
	useDeleteNotificationMutation,
	useGetChatDetailsQuery,
	useGetMessagesQuery,
	useSendAttachmentMutation,
	useMarkAsReadMutation,
	useGetUnreadCountQuery,
} = api;
