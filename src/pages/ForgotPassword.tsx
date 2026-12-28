import { TextField } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import SEO from "../components/Seo";
import { withToast } from "../lib/request";
import { useForgotPasswordMutation } from "../redux/api/api";

const ForgotPassword = () => {
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [requestReset, { isLoading }] = useForgotPasswordMutation();

	const submit = async () => {
		if (await withToast("Sending Link", requestReset({ email }))) {
			navigate("/login");
		}
	};

	return (
		<>
			<SEO
				title="Forgot Password | Travel Link"
				description="Get a link to choose a new Travel Link password."
				name="Travel Link"
				noIndex
			/>
			<AuthForm
				title="Forgot Password"
				button="Send Reset Link"
				loading={isLoading}
				onSubmit={submit}
			>
				<TextField
					required
					fullWidth
					type="email"
					label="Email"
					margin="normal"
					variant="outlined"
					autoComplete="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
				/>
			</AuthForm>
		</>
	);
};

export default ForgotPassword;
