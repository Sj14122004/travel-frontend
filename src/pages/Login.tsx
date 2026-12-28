import { useFileHandler, useInputValidation, useStrongPassword } from "6pp";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import {
	Avatar,
	Button,
	FormControl,
	FormControlLabel,
	FormLabel,
	IconButton,
	Paper,
	Radio,
	RadioGroup,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import { FormEvent, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import LocationFields from "../components/LocationFields";
import SEO from "../components/Seo";
import seo from "../constants/seo.json";
import {
	useLoginUserMutation,
	useRegisterUserMutation,
} from "../redux/api/api.ts";
import { setUser } from "../redux/reducers/userReducer.ts";
import { VisuallyHiddenInput } from "../styles/StyledComponents.tsx";
import { MAX_FILE_MB } from "../constants/constants.ts";
import { withToast } from "../lib/request.ts";
import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";

const Login = () => {
	const [isLogin, setIsLogin] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const [login] = useLoginUserMutation();
	const [register] = useRegisterUserMutation();

	const dispatch = useDispatch();
	const navigate = useNavigate();

	const name = useInputValidation("");
	const email = useInputValidation("");
	const password = useStrongPassword();
	const avatar = useFileHandler("single");

	const [dob, setDob] = useState("");
	const [sex, setSex] = useState("male");
	const [smoking, setSmoking] = useState(false);
	const [alcohol, setAlcohol] = useState(false);
	const [city, setCity] = useState("");
	const [bio, setBio] = useState("");
	const [cloudflareToken, setCloudFlareToken] = useState("");
	const turnstile = useRef<TurnstileInstance>(null);
	const [loginFailed, setLoginFailed] = useState(false);

	const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (isLoading) return;
		setIsLoading(true);

		const res = await withToast(
			"Signing In",
			login({ email: email.value, password: password.value, cloudflareToken })
		);

		if (res) {
			dispatch(setUser(res.user));
			navigate("/explore");
			return;
		}
		// A captcha answer works once, so get a new one for the next try
		setCloudFlareToken("");
		turnstile.current?.reset();
		setLoginFailed(true);
		setIsLoading(false);
		email.clear();
		password.clear();
	};

	const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (isLoading) return;

		const problem = !avatar.file
			? "Please upload a photo"
			: avatar.file.size > MAX_FILE_MB * 1024 * 1024
			? `Each file must be smaller than ${MAX_FILE_MB} MB`
			: password.value.length < 8
			? "Password must be at least 8 characters"
			: !city
			? "Please select a city"
			: "";
		if (problem) return void toast.error(problem);

		setIsLoading(true);
		const myForm = new FormData();
		myForm.set("name", name.value);
		myForm.set("email", email.value);
		myForm.set("password", password.value);
		myForm.set("photo", avatar.file!);
		myForm.set("dob", dob);
		myForm.set("sex", sex);
		myForm.set("smoking", smoking.toString());
		myForm.set("alcohol", alcohol.toString());
		myForm.set("city", city);
		myForm.set("bio", bio);

		const res = await withToast(
			"Registering",
			register({ formData: myForm }),
			"User already exists"
		);
		if (res) navigate(`/verify/${res.user?._id}`);
		setIsLoading(false);
	};

	return (
		<>
			<SEO {...seo["/login"]} name="Travel Link" />
			<AuthLayout backTo="/">
					{isLogin ? (
						<Paper
							elevation={3}
							sx={{
								padding: 4,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
							}}
						>
							<Typography variant="h5" component="h1">Login</Typography>

							<form
								key="login"
								style={{ width: "100%", marginTop: "1rem" }}
								onSubmit={handleLogin}
							>
								<TextField
									required={true}
									fullWidth
									type="email"
									autoComplete="email"
									label="Email"
									margin="normal"
									variant="outlined"
									value={email.value}
									onChange={email.changeHandler}
								/>

								<TextField
									required={true}
									fullWidth
									label="Password"
									type="password"
									autoComplete="current-password"
									margin="normal"
									variant="outlined"
									value={password.value}
									onChange={password.changeHandler}
								/>

								<Turnstile
									ref={turnstile}
									siteKey={import.meta.env.VITE_SITE_KEY}
									onSuccess={(e) => setCloudFlareToken(e)}
									onExpire={() => setCloudFlareToken("")}
								/>

								<Button
									variant="contained"
									type="submit"
									sx={{
										marginTop: "1rem",
										bgcolor: "tomato",
										":hover": { bgcolor: "red" },
									}}
									fullWidth
									disabled={isLoading}
								>
									Login
								</Button>

								<Typography textAlign={"center"} m={"1rem"}>
									OR
								</Typography>

								<Button
									variant="text"
									fullWidth
									onClick={() => setIsLogin(false)}
									disabled={isLoading}
									sx={{ color: "tomato" }}
								>
									Sign Up Instead
								</Button>

								{loginFailed && (
									<Button
										variant="text"
										fullWidth
										onClick={() => navigate("/forgot-password")}
										disabled={isLoading}
										sx={{ color: "tomato" }}
									>
										Forgot Password?
									</Button>
								)}
							</form>
						</Paper>
					) : (
						<Paper
							elevation={3}
							sx={{
								padding: 2,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								height: "100%",
								width: "100%",
							}}
						>
							<Typography variant="h5" component="h1">Sign Up</Typography>

							<form
								key="signup"
								style={{
									height: "100%",
									width: "100%",
									marginTop: "1rem",
								}}
								onSubmit={handleRegister}
							>
								<Stack
									sx={{ overflowY: "auto" }}
									height={{ xs: "70%", sm: "67%", lg: "65%" }}
								>
									<Stack position={"relative"} width={"5rem"} margin={"auto"}>
										<Avatar
											sx={{
												width: "5rem",
												height: "5rem",
												objectFit: "contain",
											}}
											src={avatar.preview!}
											alt=""
										/>
										<IconButton
											sx={{
												position: "absolute",
												bottom: "0",
												right: "0",
												color: "white",
												bgcolor: "rgba(0,0,0,0.5)",
												":has(:focus-visible)": { outline: "2px solid" },
												":hover": {
													bgColor: "rgba(0,0,0,0.7)",
												},
											}}
											component="label"
											// The file input inside takes the focus, so the label must not
											role={undefined}
											tabIndex={-1}
										>
											<>
												<CameraAltIcon />
												<VisuallyHiddenInput
													type="file"
													accept="image/*"
													aria-label="Upload a photo"
													onChange={avatar.changeHandler}
												/>
											</>
										</IconButton>
									</Stack>

									{avatar.error && (
										<Typography
											width="fit-content"
											m={"1rem auto"}
											display={"block"}
											color={"error"}
											variant="caption"
										>
											{avatar.error}
										</Typography>
									)}

									<TextField
										required={true}
										fullWidth
										label="Name"
										inputProps={{ maxLength: 50 }}
										autoComplete="name"
										margin="dense"
										variant="outlined"
										value={name.value}
										onChange={name.changeHandler}
									/>

									<TextField
										required={true}
										fullWidth
										label="Bio"
										inputProps={{ maxLength: 500 }}
										margin="dense"
										variant="outlined"
										value={bio}
										onChange={(e) => setBio(e.target.value)}
									/>

									<TextField
										required={true}
										fullWidth
										label="Email"
										type="email"
									autoComplete="email"
										margin="dense"
										variant="outlined"
										value={email.value}
										onChange={email.changeHandler}
									/>

									{email.error && (
										<Typography color={"error"} variant="caption">
											{email.error}
										</Typography>
									)}

									<TextField
										required={true}
										fullWidth
										label="Password"
										type="password"
										autoComplete="new-password"
										margin="dense"
										variant="outlined"
										value={password.value}
										onChange={password.changeHandler}
									/>

									{password.error && (
										<Typography color={"error"} variant="caption">
											{password.error}
										</Typography>
									)}

									<TextField
										required={true}
										fullWidth
										label="Date of Birth"
										type="date"
										margin="dense"
										variant="outlined"
										value={dob}
										onChange={(e) => setDob(e.target.value)}
										InputLabelProps={{
											shrink: true,
										}}
									/>

									<LocationFields
										city={city}
										setCity={setCity}
										margin={{ marginY: "0.2rem" }}
										lastMargin={{ marginY: "0.2rem" }}
									/>

									<FormControl
										sx={{
											flexDirection: "row",
											alignItems: "center",
											gap: "1.2rem",
										}}
									>
										<FormLabel id="gender-label">
											Gender
										</FormLabel>
										<RadioGroup
											aria-labelledby="gender-label"
											defaultValue="female"
											name="gender"
											sx={{ flexDirection: "row" }}
											value={sex}
											onChange={(e) => setSex(e.target.value)}
										>
											<FormControlLabel
												value="female"
												control={<Radio />}
												label="Female"
											/>
											<FormControlLabel
												value="male"
												control={<Radio />}
												label="Male"
											/>
										</RadioGroup>
									</FormControl>

									<FormControl
										sx={{
											flexDirection: "row",
											alignItems: "center",
											gap: "0.7rem",
										}}
									>
										<FormLabel id="smoking-label">
											Smoking
										</FormLabel>
										<RadioGroup
											aria-labelledby="smoking-label"
											defaultValue="false"
											name="smoking"
											sx={{ flexDirection: "row", gap: "1rem" }}
											value={smoking}
											onChange={(e) => setSmoking(e.target.value === "true")}
										>
											<FormControlLabel
												value="false"
												control={<Radio />}
												label="No"
											/>
											<FormControlLabel
												value="true"
												control={<Radio />}
												label="Yes"
											/>
										</RadioGroup>
									</FormControl>

									<FormControl
										sx={{
											flexDirection: "row",
											alignItems: "center",
											gap: "1.2rem",
										}}
									>
										<FormLabel id="alcohol-label">
											Alcohol
										</FormLabel>
										<RadioGroup
											aria-labelledby="alcohol-label"
											defaultValue="false"
											name="alcohol"
											sx={{ flexDirection: "row", gap: "1rem" }}
											value={alcohol}
											onChange={(e) => setAlcohol(e.target.value === "true")}
										>
											<FormControlLabel
												value="false"
												control={<Radio />}
												label="No"
											/>
											<FormControlLabel
												value="true"
												control={<Radio />}
												label="Yes"
											/>
										</RadioGroup>
									</FormControl>
								</Stack>

								<Button
									variant="contained"
									type="submit"
									sx={{
										marginTop: "1rem",
										bgcolor: "tomato",
										":hover": { bgcolor: "red" },
									}}
									fullWidth
									disabled={isLoading}
								>
									Sign Up
								</Button>

								<Typography textAlign={"center"} m={"1rem"}>
									OR
								</Typography>

								<Button
									variant="text"
									fullWidth
									onClick={() => setIsLogin(true)}
									disabled={isLoading}
									sx={{ color: "tomato" }}
								>
									Login Instead
								</Button>
							</form>
						</Paper>
					)}
			</AuthLayout>
		</>
	);
};

export default Login;
