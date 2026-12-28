import { TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import SEO from "../components/Seo";
import { withToast } from "../lib/request";
import { useResetPasswordMutation } from "../redux/api/api";

const ResetPassword = () => {
	const navigate = useNavigate();
	const token = useLocation().hash.slice(1);
	const [password, setPassword] = useState("");
	const [repeated, setRepeated] = useState("");
	const [error, setError] = useState("");
	const [resetPassword, { isLoading }] = useResetPasswordMutation();

	const submit = async () => {
		const problem =
			password.length < 8
				? "Password must be at least 8 characters"
				: password !== repeated
				? "Passwords do not match"
				: "";
		setError(problem);
		if (problem) return;

		if (await withToast("Saving", resetPassword({ token, password }))) {
			navigate("/login", { replace: true });
		}
	};

	return (
		<>
			<SEO
				title="Reset Password | Travel Link"
				description="Choose a new Travel Link password."
				name="Travel Link"
				noIndex
			/>
			<AuthForm
				title="Reset Password"
				button="Save Password"
				loading={isLoading}
				onSubmit={submit}
			>
				<TextField
					required
					fullWidth
					type="password"
					label="New Password"
					margin="normal"
					variant="outlined"
					autoComplete="new-password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
				/>
				<TextField
					required
					fullWidth
					type="password"
					label="Repeat Password"
					margin="normal"
					variant="outlined"
					autoComplete="new-password"
					value={repeated}
					onChange={(e) => setRepeated(e.target.value)}
				/>
				{error && (
					<Typography color={"error"} variant="caption" role="alert">
						{error}
					</Typography>
				)}
			</AuthForm>
		</>
	);
};

export default ResetPassword;
