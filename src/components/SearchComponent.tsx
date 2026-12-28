import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import {
	Box,
	FormControl,
	Input,
	InputLabel,
	MenuItem,
	Select,
	Skeleton,
	Stack,
	Typography,
} from "@mui/material";
import { forwardRef, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDebounced, useErrorToast, useLoadMore } from "../hooks/hooks";
import { useSearchTravellersInfiniteQuery } from "../redux/api/api";
import { useSocket } from "../socket";
import { ONLINE_USERS } from "../constants/events";
import { calculateAge, capitalize, transformImage } from "../lib/features";
import { EmptyState, ErrorState } from "./StateMessage";

const SearchComponent = () => {
	const [age, setAge] = useState("");
	const [sex, setSex] = useState("");
	const [destination, setDestination] = useState("");

	const [online, setOnline] = useState(0);

	const socket = useSocket();

	const {
		data,
		isLoading,
		isError,
		isFetching,
		hasNextPage,
		fetchNextPage,
		refetch,
	} = useSearchTravellersInfiniteQuery(
		// Wait for a pause in typing instead of searching on every letter
		{ age, sex, destination: useDebounced(destination.trim()) },
		{ refetchOnMountOrArgChange: 30 }
	);
	const users = data?.pages.flatMap((page) => page.users);
	const lastUserRef = useLoadMore(hasNextPage, isFetching, fetchNextPage);
	useErrorToast(isError, "Something went wrong");

	const onlineUsersListener = useCallback((data: string[]) => {
		setOnline(data.length);
	}, []);

	useEffect(() => {
		socket!.on(ONLINE_USERS, onlineUsersListener);
		socket!.emit(ONLINE_USERS);

		return () => {
			socket!.off(ONLINE_USERS, onlineUsersListener);
		};
	}, [socket, onlineUsersListener]);

	return (
		<Stack width={"100%"} height={"100%"} padding={"2rem"} gap={"2rem"}>
			<Stack
				direction={{ xs: "column", sm: "row" }}
				gap={"3rem"}
				alignItems={"center"}
			>
				<Stack flexGrow={{ xs: 0, md: 1 }}>
					<Typography>Now Online: {online}</Typography>
				</Stack>
				<Input
					placeholder="Destination"
					inputProps={{ "aria-label": "Destination", maxLength: 100 }}
					value={destination}
					onChange={(e) => setDestination(e.target.value)}
					sx={{
						bgcolor: "white",
						border: "none",
						padding: "0.5rem",
						borderRadius: "10px",
						outline: "none",
					}}
					disableUnderline
				/>

				<Box sx={{ minWidth: 120, bgcolor: "white" }}>
					<FormControl fullWidth>
						<InputLabel id="search-age-label">Age</InputLabel>
						<Select
							labelId="search-age-label"
							value={age}
							label="Age"
							onChange={(e) => setAge(e.target.value)}
						>
							<MenuItem value={"100"}>All</MenuItem>
							<MenuItem value={"20"}>Less than 20</MenuItem>
							<MenuItem value={"40"}>Less than 40</MenuItem>
						</Select>
					</FormControl>
				</Box>

				<Box sx={{ minWidth: 120, bgcolor: "white" }}>
					<FormControl fullWidth>
						<InputLabel id="search-sex-label">Sex</InputLabel>
						<Select
							labelId="search-sex-label"
							value={sex}
							label="Sex"
							onChange={(e) => setSex(e.target.value)}
						>
							<MenuItem value="">All</MenuItem>
							<MenuItem value={"male"}>Male</MenuItem>
							<MenuItem value={"female"}>Female</MenuItem>
						</Select>
					</FormControl>
				</Box>

			</Stack>

			<Stack
				width={"100%"}
				flexWrap={"wrap"}
				gap={"1rem"}
				direction={"row"}
				sx={{ overflowY: "auto" }}
				aria-busy={isFetching}
				justifyContent={"center"}
			>
				{isLoading ? (
					Array.from({ length: 10 }, (_, index) => (
						<Skeleton key={index} sx={{ height: "200px", width: "30%" }} />
					))
				) : isError && !users ? (
					<ErrorState onAction={refetch} />
				) : users?.length === 0 ? (
					<EmptyState message="No Travellers Found" />
				) : (
					users?.map((user, index) => (
							<SearchCard
								key={user._id}
								ref={index === users.length - 1 ? lastUserRef : null}
								img={user.avatar.url}
								name={user.name}
								age={calculateAge(user.dob)}
								city={capitalize(user.destination)}
								_id={user._id}
							/>
					))
				)}
			</Stack>
		</Stack>
	);
};

type SearchCardProps = {
	img: string;
	name: string;
	age: number;
	city: string;
	_id: string;
};

const SearchCard = forwardRef<HTMLAnchorElement, SearchCardProps>(({
	img,
	name,
	age,
	city,
	_id,
}, ref) => {
	return (
		<Link ref={ref} to={`/profile/${_id}`} style={{ textDecoration: "none" }}>
			<Stack
				gap={"0.5rem"}
				padding={"0.4rem"}
				borderRadius={"5px"}
				bgcolor={"white"}
				width={"220px"}
				height={"300px"}
				alignItems={"center"}
			>
				<Stack
					sx={{
						height: "78%",
						width: "100%",
						objectFit: "cover",
						borderRadius: "10px",
						":hover": { transform: "rotate(-5deg)" },
						transition: "transform 0.6s ease-in-out",
					}}
				>
					<img
						src={transformImage(img, 400)}
						alt=""
						loading="lazy"
						decoding="async"
						style={{
							height: "100%",
							width: "100%",
							objectFit: "cover",
							borderRadius: "10px",
						}}
					/>
				</Stack>
				<Typography fontWeight={600} sx={{ color: "initial" }}>{`${
					name.split(" ")[0]
				}, ${age}`}</Typography>
				<Stack direction={"row"} gap={"0.2rem"}>
					<LocationOnOutlinedIcon sx={{ color: "tomato" }} />
					<Typography sx={{ color: "initial" }}>{city}</Typography>
				</Stack>
			</Stack>
		</Link>
	);
});

export default SearchComponent;
