import { Box } from "@mui/material";
import { Component, ReactNode } from "react";
import { captureError } from "../lib/errorTracking";
import { ErrorState } from "./StateMessage";

/** Shows a message instead of a blank page when something breaks while rendering. */
class ErrorBoundary extends Component<
	{ children: ReactNode },
	{ failed: boolean }
> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	componentDidCatch(error: Error) {
		captureError(error);
	}

	render() {
		return this.state.failed ? (
			<Box height={"100vh"} width={"100%"} bgcolor={"whitesmoke"}>
				<ErrorState
					message="Oops! Something went wrong."
					action="Reload Page"
					onAction={() => window.location.reload()}
				/>
			</Box>
		) : (
			this.props.children
		);
	}
}

export default ErrorBoundary;
