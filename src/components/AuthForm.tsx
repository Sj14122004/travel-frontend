import { Button, Paper, Typography } from "@mui/material";
import { FormEvent, ReactNode } from "react";
import AuthLayout from "./AuthLayout";

/** A single-purpose form that looks like the login form. */
const AuthForm = ({
	title,
	button,
	loading,
	onSubmit,
	children,
}: {
	title: string;
	button: string;
	loading: boolean;
	onSubmit: () => void;
	children: ReactNode;
}) => (
	<AuthLayout backTo="/login">
		<Paper
			elevation={3}
			sx={{
				padding: 4,
				width: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
			}}
		>
			<Typography variant="h5" component="h1">
				{title}
			</Typography>
			<form
				style={{ width: "100%", marginTop: "1rem" }}
				onSubmit={(e: FormEvent) => {
					e.preventDefault();
					if (!loading) onSubmit();
				}}
			>
				{children}
				<Button
					variant="contained"
					type="submit"
					sx={{
						marginTop: "1rem",
						bgcolor: "tomato",
						":hover": { bgcolor: "red" },
					}}
					fullWidth
					disabled={loading}
				>
					{button}
				</Button>
			</form>
		</Paper>
	</AuthLayout>
);

export default AuthForm;
