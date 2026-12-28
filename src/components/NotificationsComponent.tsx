import DeleteIcon from "@mui/icons-material/Delete";
import DoneIcon from "@mui/icons-material/Done";
import { Avatar, IconButton, Skeleton, Stack, Typography } from "@mui/material";
import moment from "moment";
import {
	useAcceptRequestMutation,
	useDeleteNotificationMutation,
	useGetNotificationsInfiniteQuery,
	useMarkAsReadMutation,
} from "../redux/api/api";
import { forwardRef, useState } from "react";
import { useErrorToast, useLoadMore } from "../hooks/hooks";
import { transformImage } from "../lib/features";
import { withToast } from "../lib/request";
import { EmptyState, ErrorState } from "./StateMessage";
import BeenhereIcon from "@mui/icons-material/Beenhere";

const NotificationsComponent = () => {
	const {
		data,
		isLoading,
		isError,
		isFetching,
		hasNextPage,
		fetchNextPage,
		refetch,
	} = useGetNotificationsInfiniteQuery(undefined, {
		refetchOnMountOrArgChange: true,
	});
	const notifications = data?.pages.flatMap((page) => page.requests);
	const lastRef = useLoadMore(hasNextPage, isFetching, fetchNextPage);

	const [markRead] = useMarkAsReadMutation();

	const [loading, setIsLoading] = useState(false);

	useErrorToast(isError, "Something went wrong");

	const submitHandler = async () => {
		if (loading) return;
		setIsLoading(true);
		await withToast("Marking...", markRead());
		setIsLoading(false);
	};

	if (isError && !notifications) return <ErrorState onAction={refetch} />;
	return (
		<Stack
			height={"100%"}
			width={"100%"}
			alignItems={"center"}
			justifyContent={"center"}
		>
			{isLoading ? (
				<Skeleton
					sx={{
						height: { xs: "100%", sm: "80%" },
						width: { xs: "100%", sm: "80%", md: "50%" },
					}}
				/>
			) : (
				<Stack
					height={{ xs: "100%", sm: "80%" }}
					bgcolor={"white"}
					width={{ xs: "100%", sm: "80%", md: "50%" }}
					sx={{ overflowY: "auto" }}
					gap={"0.5rem"}
					paddingTop={{ xs: "1rem", sm: 0 }}
				>
					<Stack
						direction={"row"}
						width={"100%"}
						justifyContent={"space-between"}
						padding={"1rem"}
						alignItems={"center"}
					>
						<Typography component="h1" fontSize={"1.2rem"}>Notifications</Typography>
						<IconButton
							sx={{ gap: "0.2rem" }}
							disabled={loading}
							onClick={submitHandler}
						>
							<BeenhereIcon />
							<Typography>Mark All Read</Typography>
						</IconButton>
					</Stack>
					{notifications?.length === 0 && (
						<EmptyState message="No Notifications" />
					)}
					{notifications?.map((notification, index) => {
						return (
							<NotificationsCard
								key={notification._id}
								ref={index === notifications.length - 1 ? lastRef : null}
								requestType={notification.requestType}
								requestId={notification._id}
								read={notification.read}
								content={
									notification.requestType === "friend"
										? `${
												notification.sender.name.split(" ")[0]
										  } sent you a friend request`
										: notification.requestType === "upvote"
										? `${
												notification.sender.name.split(" ")[0]
										  } upvoted your profile`
										: notification.requestType === "accept"
										? `${
												notification.sender.name.split(" ")[0]
										  } accepted your friend request`
										: `${
												notification.sender.name.split(" ")[0]
										  } rejected your friend request`
								}
								avatar={notification.sender.avatar.url}
								createdAt={notification.createdAt}
							/>
						);
					})}
				</Stack>
			)}
		</Stack>
	);
};

type NotificationsCardProps = {
	content: string;
	avatar: string;
	createdAt: string;
	requestType: string;
	requestId: string;
	read: boolean;
};

const NotificationsCard = forwardRef<HTMLDivElement, NotificationsCardProps>(({
	content,
	avatar,
	createdAt,
	requestType,
	requestId,
	read,
}, ref) => {
	const timeAgo = moment(createdAt).fromNow();
	const [friend, setFriendLoading] = useState(false);

	const [acceptFriendRequest] = useAcceptRequestMutation();
	const [deleteNotification] = useDeleteNotificationMutation();

	const addFriend = async ({
		requestId,
		accept,
	}: {
		requestId: string;
		accept: boolean;
	}) => {
		if (friend) return;
		setFriendLoading(true);
		await withToast(
			accept ? "Accepting..." : "Rejecting...",
			acceptFriendRequest({ requestId, accept })
		);
		setFriendLoading(false);
	};

	const deleteHandler = async ({ requestId }: { requestId: string }) => {
		if (friend) return;
		setFriendLoading(true);
		await withToast("Deleting...", deleteNotification({ id: requestId }));
		setFriendLoading(false);
	};
	return (
		<Stack
			ref={ref}
			direction={"row"}
			gap={"1rem"}
			alignItems={"center"}
			width={"100%"}
			bgcolor={read ? "ghostwhite" : "lightgray"}
			padding={"1rem"}
			borderBottom={"0.5px solid black"}
		>
			<Avatar src={transformImage(avatar, 50)} alt="" />
			<Stack flexGrow={1}>
				<Typography>
					<b>{content}</b>
				</Typography>
				<Typography>{timeAgo}</Typography>
			</Stack>
			<Stack direction={{ xs: "column", sm: "row" }}>
				{requestType === "friend" && (
					<IconButton
						aria-label={`Reject: ${content}`}
						onClick={() => addFriend({ requestId, accept: false })}
						disabled={friend}
					>
						<DeleteIcon sx={{ color: "tomato" }} />
					</IconButton>
				)}
				{requestType !== "friend" && (
					<IconButton
						aria-label={`Delete notification: ${content}`}
						onClick={() => deleteHandler({ requestId })}
						disabled={friend}
					>
						<DeleteIcon sx={{ color: "tomato" }} />
					</IconButton>
				)}
				{requestType === "friend" && (
					<IconButton
						aria-label={`Accept: ${content}`}
						onClick={() => addFriend({ requestId, accept: true })}
						disabled={friend}
					>
						<DoneIcon sx={{ color: "green" }} />
					</IconButton>
				)}
			</Stack>
		</Stack>
	);
});

export default NotificationsComponent;
