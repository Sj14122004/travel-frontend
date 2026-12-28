import {
	Avatar,
	Button,
	IconButton,
	Skeleton,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import moment from "moment";
import { Fragment, FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import img3 from "../assets/optimized/coimbatore.webp";
import img2 from "../assets/optimized/munnar.webp";
import {
	useAcceptRequestMutation,
	useGetFriendRequestsInfiniteQuery,
	useGetRecentActivitesQuery,
	usePopularTravellersInfiniteQuery,
	useUpdateTravellerStatusMutation,
} from "../redux/api/api";
import { RootState } from "../redux/store";
import Search from "@mui/icons-material/Search";
import { calculateAge, capitalize, transformImage } from "../lib/features";
import MenuIcon from "@mui/icons-material/Menu";
import { setIsDrawerOpen } from "../redux/reducers/miscReducer";
import { useErrorToast, useLoadMore } from "../hooks/hooks";
import { withToast } from "../lib/request";
import LocationFields from "./LocationFields";
import { ErrorState } from "./StateMessage";

// Show what we have at once and refresh it in the background.
const fresh = { refetchOnMountOrArgChange: true };

const ExploreComponent = () => {
	const friendRequests = useGetFriendRequestsInfiniteQuery(undefined, fresh);
	const recentActivity = useGetRecentActivitesQuery(undefined, fresh);
	const popular = usePopularTravellersInfiniteQuery(undefined, fresh);
	const [updateTravelStatus] = useUpdateTravellerStatusMutation();
	const [acceptFriendRequest] = useAcceptRequestMutation();

	const { user } = useSelector((state: RootState) => state.user);
	const dispatch = useDispatch();

	const [destination, setDestination] = useState(capitalize(user?.destination));
	const [date, setDate] = useState(user?.date?.split("T")[0] ?? "");
	const [loading, setIsLoading] = useState(false);
	const [friend, setFriendLoading] = useState(false);

	const requests = friendRequests.data?.pages.flatMap((page) => page.requests);
	const travellers = popular.data?.pages.flatMap((page) => page.users);

	const lastRequestRef = useLoadMore(
		friendRequests.hasNextPage,
		friendRequests.isFetching,
		friendRequests.fetchNextPage
	);
	const lastTravellerRef = useLoadMore(
		popular.hasNextPage,
		popular.isFetching,
		popular.fetchNextPage
	);

	useErrorToast(
		friendRequests.isError || recentActivity.isError || popular.isError,
		"Something went wrong"
	);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (loading) return;
		if (!destination) return void toast.error("Please select a city");

		setIsLoading(true);
		const updated = await withToast(
			"Updating Status",
			updateTravelStatus({ destination, date, explore: true })
		);
		if (updated) {
			setDestination("");
			setDate("");
		}
		setIsLoading(false);
	};

	const addFriend = async (requestId: string) => {
		if (friend) return;
		setFriendLoading(true);
		await withToast(
			"Accepting...",
			acceptFriendRequest({ requestId, accept: true })
		);
		setFriendLoading(false);
	};

	return (
		<Stack
			minHeight={"100vh"}
			width={"100%"}
			padding={"2rem"}
			gap={"2rem"}
			position={"relative"}
		>
			<IconButton
				aria-label="Open menu"
				sx={{
					position: "absolute",
					top: 4,
					left: 2,
					display: { xs: "black", lg: "none" },
				}}
				onClick={() => dispatch(setIsDrawerOpen(true))}
			>
				<MenuIcon />
			</IconButton>
			<Stack
				bgcolor={"white"}
				height={"23rem"}
				width={"100%"}
				mt="2rem"
				borderRadius={"5px"}
				padding={"2rem"}
				gap={"1rem"}
			>
				<Typography variant="h5" component="h1" width={"100%"}>
					Popular Travellers
				</Typography>

				<Stack
					direction={"row"}
					sx={{
						height: "90%",
						overflowX: "auto",
						width: "100%",
						justifyContent: "center",
						flexWrap: "wrap",
						boxSizing: "unset",
					}}
					gap={"2rem"}
				>
					{popular.isLoading ? (
						Array.from({ length: 5 }, (_, index) => (
							<Skeleton key={index} height={"100%"} width="170px" />
						))
					) : popular.isError && !travellers ? (
						<ErrorState onAction={popular.refetch} />
					) : travellers?.length === 0 ? (
						<Stack
							height={"100%"}
							justifyContent={"center"}
							alignItems={"center"}
							gap={"1rem"}
						>
							<Search sx={{ fontSize: "2rem" }} />
							<Typography fontSize={"1.5rem"}>No Popular Users</Typography>
						</Stack>
					) : (
						travellers?.map((user, index) => (
							<Stack
								key={user._id}
								ref={index === travellers.length - 1 ? lastTravellerRef : null}
								height={"100%"}
								gap={"1rem"}
							>
								<Stack
									sx={{
										height: "80%",
									}}
								>
									<img
										src={transformImage(user.avatar.url, 300)}
										alt=""
										loading="lazy"
										decoding="async"
										style={{
											height: "100%",
											width: "170px",
											objectFit: "cover",
											borderRadius: "3px",
										}}
									/>
								</Stack>
								<Typography textAlign={"center"}>
									{user.name.split(" ")[0]}, {calculateAge(user.dob)}
								</Typography>
							</Stack>
						))
					)}
				</Stack>
			</Stack>

			<Stack
				direction={"row"}
				gap={"2rem"}
				width={"100%"}
				flexWrap={"wrap"}
				justifyContent={"center"}
			>
				<Stack
					bgcolor={"white"}
					height={"280px"}
					width={"280px"}
					borderRadius={"5px"}
					padding={"1rem"}
					gap={"1rem"}
				>
					<Typography fontWeight={550}>You may like</Typography>
					<Stack width={"100%"} gap={"1.4rem"}>
						<Stack direction={"row"} gap={"1rem"}>
							<Avatar
								src={img2}
								alt="Munnar"
								sx={{
									borderRadius: 0,
									height: "5rem",
									width: "60%",
								}}
							/>
							<Stack justifyContent={"center"}>
								<Typography fontWeight={530}>Munnar</Typography>
								<Typography fontWeight={530}>Kerala</Typography>
							</Stack>
						</Stack>

						<Typography border={"1px solid gray"} />

						<Stack direction={"row"} gap={"1rem"}>
							<Avatar
								src={img3}
								alt="Coimbatore"
								sx={{
									borderRadius: 0,
									height: "5rem",
									width: "60%",
								}}
							/>
							<Stack justifyContent={"center"}>
								<Typography fontWeight={530}>Coimbatore</Typography>
								<Typography fontWeight={530}>Tamil Nadu</Typography>
							</Stack>
						</Stack>
					</Stack>
				</Stack>
				{friendRequests.isLoading ? (
					<Skeleton
						sx={{
							height: "280px",
							width: "280px",
							borderRadius: "5px",
							padding: "1rem",
						}}
					/>
				) : (
					<Stack
						bgcolor={"white"}
						height={"280px"}
						width={"280px"}
						borderRadius={"5px"}
						padding={"1rem"}
						gap={"1rem"}
					>
						<Typography fontWeight={550}>Friend request</Typography>
						<Stack gap={"1rem"} sx={{ overflowY: "auto" }}>
							{friendRequests.isError && !requests ? (
								<ErrorState onAction={friendRequests.refetch} />
							) : requests?.length === 0 ? (
								<Typography textAlign={"center"}>No Friend Requests</Typography>
							) : (
								requests?.map((request, index) => (
									<Fragment key={request._id}>
										<Stack
											ref={index === requests.length - 1 ? lastRequestRef : null}
											direction={"row"}
											gap={"1rem"}
											alignItems={"center"}
										>
											<Avatar
												src={transformImage(request.sender.avatar.url, 50)}
												alt=""
												sx={{ borderRadius: 0 }}
											/>
											<Stack flexGrow={1}>
												<Typography>
													{request.sender.name.split(" ")[0]}
												</Typography>
												<Typography>
													{calculateAge(request.sender.dob)}
												</Typography>
											</Stack>
											<Stack>
												<Button
													variant="contained"
													sx={{
														color: "tomato",
														bgcolor: "pink",
														":hover": { bgcolor: "pink" },
													}}
													aria-label={`Accept friend request from ${request.sender.name}`}
													onClick={() => addFriend(request._id)}
													disabled={friend}
												>
													Accept
												</Button>
											</Stack>
										</Stack>

										<Typography border={"1px solid gray"} />
									</Fragment>
								))
							)}
						</Stack>
					</Stack>
				)}
				{recentActivity.isLoading ? (
					<Skeleton sx={{ height: "280px", width: "280px", padding: "1rem" }} />
				) : (
					<Stack
						bgcolor={"white"}
						height={"280px"}
						width={"280px"}
						borderRadius={"5px"}
						padding={"1rem"}
						gap={"1rem"}
					>
						<Typography fontWeight={550}>Recent Activity</Typography>
						<Stack
							gap={"0.4rem"}
							sx={{ overflowY: { xs: "auto", sm: "hidden" } }}
						>
							{recentActivity.isError && !recentActivity.data ? (
								<ErrorState onAction={recentActivity.refetch} />
							) : recentActivity.data?.requests.length === 0 ? (
								<Typography textAlign={"center"}>No Recent Activity</Typography>
							) : (
								recentActivity.data?.requests.map((request) => (
									<ActivityCard
										key={request._id}
										content={
											request.requestType === "friend"
												? `Friend request to ${
														request.receiver.name.split(" ")[0]
												  }`
												: request.requestType === "upvote"
												? `Upvoted ${
														request.receiver.name.split(" ")[0]
												  }'s profile`
												: request.requestType === "accept"
												? `Accepted ${
														request.receiver.name.split(" ")[0]
												  }'s friend request`
												: `Rejected ${
														request.receiver.name.split(" ")[0]
												  }'s friend request`
										}
										createdAt={request.createdAt}
										avatar={request.receiver.avatar.url}
									/>
								))
							)}
						</Stack>
					</Stack>
				)}
				<Stack
					bgcolor={"white"}
					height={"280px"}
					width={"280px"}
					borderRadius={"5px"}
					padding={"1rem"}
					gap={"1rem"}
				>
					<Typography fontWeight={550}>Start Looking For Traveller</Typography>
					<Stack sx={{ overflowY: "auto" }}>
						<form onSubmit={handleSubmit}>
							<LocationFields
								city={destination}
								setCity={setDestination}
								margin={{ marginY: "0.6rem" }}
								lastMargin={{ marginTop: "0.6rem" }}
							/>
							<TextField
								required={true}
								fullWidth
								type="date"
								label="Travel Date"
								placeholder="Travel Date"
								margin="normal"
								variant="outlined"
								value={date}
								onChange={(e) => setDate(e.target.value)}
								InputLabelProps={{
									shrink: true,
								}}
							/>
							<Button
								variant="contained"
								type="submit"
								color="error"
								fullWidth
								disabled={loading}
							>
								Update
							</Button>
						</form>
					</Stack>
				</Stack>
			</Stack>
		</Stack>
	);
};

const ActivityCard = ({
	content,
	createdAt,
	avatar,
}: {
	content: string;
	createdAt: string;
	avatar: string;
}) => {
	const timeAgo = moment(createdAt).fromNow();
	return (
		<Stack direction={"row"} gap={"1rem"} alignItems={"center"} width={"100%"}>
			<Avatar
				src={transformImage(avatar, 50)}
				alt=""
				sx={{ borderRadius: 0 }}
			/>
			<Stack flexGrow={1}>
				<Typography>{content}</Typography>
				<Typography>{timeAgo}</Typography>
			</Stack>
		</Stack>
	);
};

export default ExploreComponent;
