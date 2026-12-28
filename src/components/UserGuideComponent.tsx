import { Stack, Typography } from "@mui/material";
import img from "../assets/optimized/status-1200.webp";
import img1 from "../assets/optimized/search.webp";
import img2 from "../assets/optimized/profile.webp";
import img3 from "../assets/optimized/chat.webp";

const UserGuideComponent = () => {
	return (
		<Stack width={"100%"} height={"100%"} padding={"2rem"} gap={"4rem"}>
			<Typography textAlign={"center"} variant="h4"
				component="h1">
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
						1. Update your travelling status on profile page.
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
						2. Start searching for travellers on search page.
					</Typography>
					<img
						src={img1}
						alt="Search page listing travellers"
						decoding="async"
						style={{ aspectRatio: "1598 / 970", height: "80%", width: "100%", objectFit: "contain" }}
					/>
				</Stack>
				<Stack
					gap={"1rem"}
					sx={{ height: "40%", width: { xs: "100%", md: "30%" } }}
				>
					<Typography textAlign={"center"}>
						3. Click on traveller's profile and send friend request.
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
						4. Wail till the traveller accepts your request and then start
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
	);
};

export default UserGuideComponent;
