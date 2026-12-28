import MenuIcon from "@mui/icons-material/Menu";
import { Drawer, Grid, IconButton, Skeleton } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import ChatList from "../components/ChatList";
import Header from "../components/Header";
import Messages from "../components/Messages";
import SEO from "../components/Seo";
import {
	ONLINE_USERS,
	REFETCH_CHATS,
} from "../constants/events";
import { useMyChatsInfiniteQuery } from "../redux/api/api";
import { setIsDrawerOpen } from "../redux/reducers/miscReducer";
import { RootState } from "../redux/store";
import { useSocket } from "../socket";
import { useErrorToast, useLoadMore } from "../hooks/hooks";
import { ErrorState } from "../components/StateMessage";

const OpenChat = () => {
	const params = useParams();
	const dispatch = useDispatch();
	const {
		data,
		isLoading,
		isError,
		refetch,
		hasNextPage,
		isFetching,
		fetchNextPage,
	} = useMyChatsInfiniteQuery(undefined, { refetchOnMountOrArgChange: true });
	const chats = data?.pages.flatMap((page) => page.chats);
	const lastChatRef = useLoadMore(hasNextPage, isFetching, fetchNextPage);
	useErrorToast(isError, "Failed to load chats");

	const { newMessagesAlert } = useSelector((state: RootState) => state.chat);
	const { isDrawerOpen } = useSelector((state: RootState) => state.misc);

	const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

	const socket = useSocket();
	const onlineUsersHandler = useCallback((data: string[]) => {
		setOnlineUsers(data);
	}, []);

	const refetchChatsHandler = useCallback(() => {
		refetch();
	}, [refetch]);

	useEffect(() => {
		socket!.on(REFETCH_CHATS, refetchChatsHandler);
		socket!.on(ONLINE_USERS, onlineUsersHandler);
		socket!.emit(ONLINE_USERS);

		return () => {
			socket!.off(REFETCH_CHATS, refetchChatsHandler);
			socket!.off(ONLINE_USERS, onlineUsersHandler);
		};
	}, [
		socket,
		refetchChatsHandler,
		onlineUsersHandler,
	]);

	return (
		<>
			<SEO
				title="Chat with Travel Partners | Travel Link"
				description="Chat with your travel partners on Travel Link and stay connected while planning your next adventure. Exchange messages, share trip details, and build meaningful connections with fellow travelers. Start your conversation and collaborate with like-minded adventurers on Travel Link."
				name="Travel Link"
			/>
			<Grid container height={"100vh"} width={"100vw"}>
				<IconButton
					aria-label="Open menu"
					sx={{
						display: { xs: "block", lg: "none" },
						position: "absolute",
						top: 4,
						left: 2,
					}}
					onClick={() => dispatch(setIsDrawerOpen(true))}
				>
					<MenuIcon />
				</IconButton>
				<Drawer
					open={isDrawerOpen}
					sx={{ display: { xs: "block", lg: "none" } }}
					onClose={() => dispatch(setIsDrawerOpen(false))}
				>
					<Header />
				</Drawer>
				<Grid
					item
					height={"100%"}
					xs={0}
					lg={2}
					sx={{ display: { xs: "none", lg: "block" } }}
				>
					<Header />
				</Grid>
				<Grid
					item
					height={"100%"}
					xs={0}
					sm={5}
					lg={3}
					bgcolor={"whitesmoke"}
					sx={{ display: { xs: "none", sm: "block" } }}
				>
					{isLoading ? (
						<Skeleton sx={{ height: "100%", width: "100%" }} />
					) : isError && !chats ? (
						<ErrorState message="Failed to load chats" onAction={refetch} />
					) : (
						<ChatList
							chats={chats}
							lastChatRef={lastChatRef}
							chatId={params.chatId!}
							newMessagesAlert={newMessagesAlert}
							onlineUsers={onlineUsers}
						/>
					)}
				</Grid>

				<Grid item component="main" height={"100%"} xs={12} sm={7} lg={7} bgcolor={"whitesmoke"}>
					<Messages chatId={params.chatId!} onlineUsers={onlineUsers} />
				</Grid>
			</Grid>
		</>
	);
};

export default OpenChat;
