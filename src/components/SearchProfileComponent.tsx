import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import { Button, IconButton, Skeleton, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import {
	useGetProfileQuery,
	useHasUpvotedProfileQuery,
	useSendFriendRequestMutation,
	useUpvoteProfileMutation,
} from "../redux/api/api";
import { useErrorToast } from "../hooks/hooks";
import { calculateAge, capitalize, transformImage } from "../lib/features";
import { withToast } from "../lib/request";
import { ErrorState } from "./StateMessage";
import SEO from "./Seo";

const SearchProfileComponent = () => {
	const [loading, setIsLoading] = useState(false);
	const [upvoteLoading, setUpvoteLoading] = useState(false);
	const params = useParams();

	const { data, isLoading, isError, error, refetch } = useGetProfileQuery({
		id: params.id!,
	});
	const [sendFriendRequest] = useSendFriendRequestMutation();
	const { data: upvoted, isLoading: upvotedLoading } =
		useHasUpvotedProfileQuery({ id: params.id! });
	const [upvoteProfile] = useUpvoteProfileMutation();

	const notFound =
		isError && "status" in error && (error.status === 400 || error.status === 404);
	useErrorToast(isError, notFound ? "Invalid User Id" : "Something went wrong");

	if (notFound) return <Navigate to={"/search"} replace />;
	if (isError && !data) return <ErrorState onAction={refetch} />;

	const submitHandler = async () => {
		if (loading) return;
		setIsLoading(true);
		await withToast(
			"Sending Friend Request...",
			sendFriendRequest({ receiver: params.id! })
		);
		setIsLoading(false);
	};

	const upvotePerson = async () => {
		if (upvoteLoading) return;
		setUpvoteLoading(true);
		await withToast("Upvoting...", upvoteProfile({ id: params.id! }));
		setUpvoteLoading(false);
	};

	return isLoading ? (
		<ProfileSkeleton />
	) : (
		<>
			<SEO
				title={`${data?.user?.name} - Travel Partner Profile | Travel Link`}
				description={`Explore the profile of ${data?.user?.name} on Travel Link. Learn about their travel interests, past adventures, and upcoming trips. Connect with them to find potential travel partners and join in their exciting journeys. Discover more about ${data?.user?.name} and enhance your travel experience with Travel Link.`}
				name="Travel Link"
			/>
			<Stack
				width={"100%"}
				height={"100%"}
				direction={{ xs: "column", md: "row" }}
				padding={"2rem"}
				gap={{ xs: "4rem", md: "2rem" }}
			>
				<Stack
					height={{ xs: "50%", md: "100%" }}
					width={{ xs: "100%", md: "50%" }}
					gap={"1rem"}
				>
					<img
						src={data?.user && transformImage(data.user.avatar.url, 800)}
						alt={data?.user?.name}
						style={{
							height: "90%",
							width: "100%",
							borderRadius: "10px",
							objectFit: "cover",
							marginTop: "1rem",
						}}
					/>

					<Button
						variant="contained"
						sx={{
							color: "white",
							bgcolor: "tomato",
							":hover": { bgcolor: "red" },
							padding: "1rem",
						}}
						onClick={submitHandler}
						disabled={loading}
					>
						<PersonAddIcon sx={{ mr: "0.5rem" }} /> Send Friend Request
					</Button>
				</Stack>
				<Stack
					height={{ xs: "50%", md: "100%" }}
					width={{ xs: "100%", md: "50%" }}
					padding={"1rem"}
					gap={"1.9rem"}
				>
					<Stack direction={"row"} width={"100%"} alignItems={"center"}>
						<Typography component="h1" flexGrow={1}>
							<b style={{ fontSize: "1.5rem" }}>{data?.user?.name}</b>
						</Typography>
						<Stack direction={"row"}>
							<LocationOnOutlinedIcon sx={{ color: "tomato" }} />
							<Typography>
								{capitalize(data?.user?.city)}
							</Typography>
						</Stack>
					</Stack>

					<Typography>{`"${data?.user?.bio}"`}</Typography>

					<Typography
						sx={{
							bgcolor: "white",
							borderRadius: "20px",
							padding: "0.7rem",
							width: "fit-content",
						}}
					>
						Sex: <b>{data?.user?.sex === "male" ? "Male" : "Female"}</b>
					</Typography>

					<Typography
						sx={{
							bgcolor: "white",
							borderRadius: "20px",
							padding: "0.7rem",
							width: "fit-content",
						}}
					>
						Age: <b>{calculateAge(data?.user?.dob as Date)}</b>
					</Typography>

					<Typography
						sx={{
							bgcolor: "white",
							borderRadius: "20px",
							padding: "0.7rem",
							width: "fit-content",
						}}
					>
						Smoking: <b>{data?.user?.smoking ? "Yes" : "No"}</b>
					</Typography>

					<Typography
						sx={{
							bgcolor: "white",
							borderRadius: "20px",
							padding: "0.7rem",
							width: "fit-content",
						}}
					>
						Alcohol: <b>{data?.user?.alcohol ? "Yes" : "No"}</b>
					</Typography>

					<Typography
						sx={{
							bgcolor: "white",
							borderRadius: "20px",
							padding: "0.7rem",
							width: "fit-content",
						}}
					>
						Destination:{" "}
						<b>
							{data?.user?.destination
								? capitalize(data.user.destination)
								: "Not decided"}
						</b>
					</Typography>

					<Typography
						sx={{
							bgcolor: "white",
							borderRadius: "20px",
							padding: "0.7rem",
							width: "fit-content",
						}}
					>
						Date:{" "}
						<b>
							{data?.user?.date
								? new Date(data.user.date).toDateString()
								: "Not decided"}
						</b>
					</Typography>

					{upvotedLoading ? (
						<Skeleton width={"2rem"} height={"2rem"} />
					) : (
						<Stack direction={"row"} gap={"1rem"} alignItems={"center"}>
							<Typography>Upvote the profile:</Typography>
							<IconButton
								onClick={upvotePerson}
								disabled={upvoteLoading}
								aria-label="Upvote the profile"
								aria-pressed={Boolean(upvoted?.isPresent)}
							>
								{upvoted?.isPresent ? (
									<ThumbUpAltIcon sx={{ fontSize: "2rem", color: "black" }} />
								) : (
									<ThumbUpOffAltIcon
										sx={{ fontSize: "2rem", color: "black" }}
									/>
								)}
							</IconButton>
						</Stack>
					)}
				</Stack>
			</Stack>
		</>
	);
};

/** Same shape as the page, so nothing jumps when the profile arrives. */
const ProfileSkeleton = () => (
	<Stack
		width={"100%"}
		height={"100%"}
		direction={{ xs: "column", md: "row" }}
		padding={"2rem"}
		gap={{ xs: "4rem", md: "2rem" }}
		aria-busy
		aria-label="Loading profile"
	>
		<Stack
			height={{ xs: "50%", md: "100%" }}
			width={{ xs: "100%", md: "50%" }}
			gap={"1rem"}
		>
			<Skeleton
				variant="rounded"
				height={"90%"}
				sx={{ borderRadius: "10px", marginTop: "1rem" }}
			/>
			<Skeleton variant="rounded" height={"3.5rem"} />
		</Stack>
		<Stack
			height={{ xs: "50%", md: "100%" }}
			width={{ xs: "100%", md: "50%" }}
			padding={"1rem"}
			gap={"1.9rem"}
		>
			<Skeleton height={"2.3rem"} />
			{Array.from({ length: 7 }, (_, index) => (
				<Skeleton key={index} height={"2.9rem"} width={"8rem"} />
			))}
		</Stack>
	</Stack>
);

export default SearchProfileComponent;
