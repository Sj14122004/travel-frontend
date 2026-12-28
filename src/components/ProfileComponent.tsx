import {
	Avatar,
	Button,
	Dialog,
	DialogTitle,
	Skeleton,
	Stack,
	Switch,
	TextField,
	Typography,
} from "@mui/material";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
	useMyProfileQuery,
	useUpdateTravellerStatusMutation,
} from "../redux/api/api";
import { setTravelStatus } from "../redux/reducers/miscReducer";
import { RootState } from "../redux/store";
import { useErrorToast } from "../hooks/hooks";
import { transformImage } from "../lib/features";
import { withToast } from "../lib/request";
import LocationFields from "./LocationFields";
import { ErrorState } from "./StateMessage";

const ProfileComponent = () => {
	const [updateTravelStatus] = useUpdateTravellerStatusMutation();
	const dispatch = useDispatch();
	const { isTravelStatusOpen } = useSelector((state: RootState) => state.misc);

	const { data, isLoading, isError, refetch } = useMyProfileQuery();

	const [destination, setDestination] = useState("");
	const [date, setDate] = useState("");
	const [loading, setIsLoading] = useState(false);

	useErrorToast(isError, "Something went wrong");

	if (isError && !data) return <ErrorState onAction={refetch} />;

	const handleClose = () => {
		dispatch(setTravelStatus(false));
	};

	const handleChange = async () => {
		if (loading) return;
		if (!data?.user?.isLookingForTraveller) {
			dispatch(setTravelStatus(true));
			return;
		}
		setIsLoading(true);
		await withToast("Updating Status", updateTravelStatus({}));
		setIsLoading(false);
	};

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (loading) return;
		if (!destination) return void toast.error("Please select a city");

		setIsLoading(true);
		const updated = await withToast(
			"Updating Status",
			updateTravelStatus({ destination, date })
		);
		if (updated) {
			dispatch(setTravelStatus(false));
			setDestination("");
			setDate("");
		}
		setIsLoading(false);
	};

	return isLoading ? (
		<Skeleton sx={{ width: "100%", height: "100%" }} />
	) : (
		<Stack
			width={"100%"}
			height={"100%"}
			direction={{ xs: "column", md: "row" }}
			padding={"1rem"}
			gap={"2rem"}
			alignItems={"center"}
		>
			<Avatar
				src={data?.user && transformImage(data.user.avatar.url, 800)}
				alt={data?.user?.name}
				sx={{
					height: { xs: "50%", md: "100%" },
					width: { xs: "80%", md: "60%" },
					alignSelf: "center",
				}}
			/>

			<Stack width={{ xs: "100%", md: "50%" }} gap={"1.9rem"}>
				<Stack
					direction={{ xs: "column", sm: "row" }}
					borderBottom={"1px solid gray"}
					padding={"1rem"}
				>
					<Typography variant="h5" flexGrow={1}>
						Name:{" "}
					</Typography>
					<Typography variant="h5">{data?.user?.name}</Typography>
				</Stack>

				<Stack
					direction={{ xs: "column", sm: "row" }}
					borderBottom={"1px solid gray"}
					padding={"1rem"}
				>
					<Typography variant="h5" flexGrow={1}>
						Email:{" "}
					</Typography>
					<Typography variant="h5">{data?.user?.email}</Typography>
				</Stack>

				<Stack
					direction={{ xs: "column", sm: "row" }}
					borderBottom={"1px solid gray"}
					padding={"1rem"}
				>
					<Typography variant="h5" flexGrow={1}>
						Looking for traveller:{" "}
					</Typography>
					<Switch
						checked={Boolean(data?.user?.isLookingForTraveller)}
						onChange={handleChange}
						inputProps={{ "aria-label": "Looking for traveller" }}
						size="medium"
					/>
				</Stack>
			</Stack>

			<Dialog open={isTravelStatusOpen} onClose={handleClose}>
				<Stack height={"100%"} width={"100%"} padding={"1rem"} gap={"1rem"}>
					<DialogTitle textAlign={"center"}>Travel Data</DialogTitle>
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
			</Dialog>
		</Stack>
	);
};

export default ProfileComponent;
