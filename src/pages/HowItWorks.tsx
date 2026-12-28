import { Button, Stack, Typography } from "@mui/material";
import img from "../assets/optimized/status-1200.webp";
import img1 from "../assets/optimized/search.webp";
import img2 from "../assets/optimized/profile.webp";
import img3 from "../assets/optimized/chat.webp";
import img4 from "../assets/optimized/sign-up.webp";
import { useNavigate } from "react-router-dom";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import SEO from "../components/Seo";
import seo from "../constants/seo.json";

const HowItWorks = () => {
	const navigate = useNavigate();
	return (
		<>
			<SEO {...seo["/how-it-works"]} name="Travel Link" />
			<Stack
				width={"100vw"}
				height={{ xs: "140vh", md: "100vh" }}
				padding={"2rem"}
				gap={"4rem"}
				position={"relative"}
				zIndex={10}
			>
				<Stack
					width={"100vw"}
					height={"100%"}
					bgcolor={"whitesmoke"}
					sx={{ position: "fixed", top: 0, left: 0, zIndex: -1 }}
				/>
				<Button
					variant="contained"
					sx={{ position: "absolute", top: "2rem", left: "1.5rem" }}
					aria-label="Back to home"
					onClick={() => navigate("/")}
				>
					<KeyboardBackspaceIcon />
				</Button>
				<Typography
					textAlign={"center"}
					variant="h4"
				component="h1"
					mt={{ xs: "3rem", sm: 0 }}
				>
					How to get started
				</Typography>

				<Stack
					direction={"row"}
					flexWrap={"wrap"}
					gap={"4rem"}
					height={"88%"}
					width={"100%"}
					justifyContent={"center"}
				>
					<Stack
						gap={"1rem"}
						sx={{ height: "40%", width: { xs: "100%", md: "30%" } }}
					>
						<Typography textAlign={"center"}>
							1. Create your account and then sign in.
						</Typography>
						<img
							src={img4}
							alt="Sign up form"
							decoding="async"
							style={{ aspectRatio: "1919 / 969", height: "84%", width: "100%", objectFit: "contain" }}
						/>
					</Stack>
					<Stack
						gap={{ md: "0rem", lg: "1rem" }}
						sx={{ height: "40%", width: { xs: "100%", md: "30%" } }}
					>
						<Typography textAlign={"center"}>
							2. Update your travelling status on profile page.
						</Typography>
						<img
							src={img}
							alt="Profile page with the looking for traveller switch"
							decoding="async"
							style={{ aspectRatio: "1916 / 937", height: "84%", width: "100%", objectFit: "contain" }}
						/>
					</Stack>
					<Stack
						gap={"1rem"}
						sx={{ height: "40%", width: { xs: "100%", md: "30%" } }}
					>
						<Typography textAlign={"center"}>
							3. Start searching for travellers on search page.
						</Typography>
						<img
							src={img1}
							alt="Search page listing travellers"
							decoding="async"
							style={{ aspectRatio: "1598 / 970", height: "84%", width: "100%", objectFit: "contain" }}
						/>
					</Stack>
					<Stack
						gap={"2rem"}
						sx={{ height: "40%", width: { xs: "100%", md: "30%" } }}
					>
						<Typography textAlign={"center"}>
							4. Click on traveller's profile and send friend request.
						</Typography>
						<img
							src={img2}
							alt="Traveller profile with a Send Friend Request button"
							decoding="async"
							style={{ aspectRatio: "1598 / 969", height: "84%", width: "100%", objectFit: "contain" }}
						/>
					</Stack>
					<Stack
						gap={"1rem"}
						sx={{ height: "40%", width: { xs: "100%", md: "30%" } }}
					>
						<Typography textAlign={"center"}>
							5. Wail till the traveller accepts your request and then start
							chatting.
						</Typography>
						<img
							src={img3}
							alt="Chat page"
							decoding="async"
							style={{ aspectRatio: "1597 / 971", height: "84%", width: "100%", objectFit: "contain" }}
						/>
					</Stack>
				</Stack>
			</Stack>
		</>
	);
};

export default HowItWorks;
