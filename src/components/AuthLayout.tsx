import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import { Button, Container, Stack } from "@mui/material";
import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import small from "../assets/optimized/login-1280.webp";
import medium from "../assets/optimized/login-1920.webp";
import large from "../assets/optimized/login-2560.webp";

/** Beach background and back button shared by login and the password pages. */
const AuthLayout = ({
	backTo,
	children,
}: {
	backTo: string;
	children: ReactNode;
}) => {
	const navigate = useNavigate();
	return (
		<Stack
			height={"100vh"}
			justifyContent={"center"}
			width={"100vw"}
			alignItems={"flex-end"}
			sx={{
				backgroundImage: {
					xs: `url(${small})`,
					md: `url(${medium})`,
					xl: `url(${large})`,
				},
				backgroundSize: "cover",
				backgroundRepeat: "no-repeat",
				overflow: "hidden",
			}}
		>
			<Container
				component={"main"}
				maxWidth="xs"
				sx={{
					height: { xs: "90vh", sm: "85vh", md: "80vh" },
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					alignItems: "center",
					gap: "1rem",
				}}
			>
				<Button
					variant="contained"
					sx={{ alignSelf: "flex-start" }}
					aria-label={backTo === "/" ? "Back to home" : "Back to login"}
					onClick={() => navigate(backTo)}
				>
					<KeyboardBackspaceIcon />
				</Button>
				{children}
			</Container>
		</Stack>
	);
};

export default AuthLayout;
