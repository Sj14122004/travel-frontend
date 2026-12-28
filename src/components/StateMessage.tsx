import { Button, Stack, Typography } from "@mui/material";
import Search from "@mui/icons-material/Search";

/** Same look as the "No Popular Users" message on the explore page. */
export const EmptyState = ({ message }: { message: string }) => (
	<Stack
		height={"100%"}
		justifyContent={"center"}
		alignItems={"center"}
		gap={"1rem"}
		role="status"
	>
		<Search sx={{ fontSize: "2rem" }} />
		<Typography fontSize={"1.5rem"} textAlign={"center"}>
			{message}
		</Typography>
	</Stack>
);

export const ErrorState = ({
	message = "Something went wrong",
	action = "Try Again",
	onAction,
}: {
	message?: string;
	action?: string;
	onAction: () => void;
}) => (
	<Stack
		height={"100%"}
		width={"100%"}
		justifyContent={"center"}
		alignItems={"center"}
		gap={"1rem"}
		padding={"1rem"}
		role="alert"
	>
		<Typography textAlign={"center"}>{message}</Typography>
		<Button variant="contained" color="error" onClick={onAction}>
			{action}
		</Button>
	</Stack>
);
