import { lazy, Suspense, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { RootState } from "./redux/store";
import ProtectedRoute from "./components/ProtectedRoute";
import { setUser } from "./redux/reducers/userReducer";
import ErrorBoundary from "./components/ErrorBoundary";
import Loader from "./components/Loader";
import { fetchCurrentUser } from "./lib/session";
import { Toaster } from "react-hot-toast";

const loadExplore = () => import("./pages/Explore");
const loadSearch = () => import("./pages/Search");
const loadSearchProfile = () => import("./pages/SearchProfile");
const loadProfile = () => import("./pages/Profile");
const loadNotifications = () => import("./pages/Notifications");
const loadChat = () => import("./pages/Chat");

const Home = lazy(() => import("./pages/Home"));
const Explore = lazy(loadExplore);
const Search = lazy(loadSearch);
const SearchProfile = lazy(loadSearchProfile);
const Profile = lazy(loadProfile);
const Notifications = lazy(loadNotifications);
const Chat = lazy(loadChat);
const Login = lazy(() => import("./pages/Login"));
const Verify = lazy(() => import("./pages/Verify"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const OpenChat = lazy(() => import("./pages/OpenChat"));
const UserGuide = lazy(() => import("./pages/UserGuide"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const NotFound = lazy(() => import("./pages/NotFound"));
// Visitors who are not logged in never download the live chat code
const SocketProvider = lazy(() => import("./socket"));

const App = () => {
	const { user, isLoading } = useSelector((state: RootState) => state.user);
	const dispatch = useDispatch();
	const loggedIn = Boolean(user?._id);

	useEffect(() => {
		fetchCurrentUser().then((current) => dispatch(setUser(current)));
	}, [dispatch]);

	useEffect(() => {
		if (!loggedIn) return;
		// Once things are quiet, fetch the other pages so opening them is instant
		const timer = setTimeout(() => {
			for (const load of [
				loadExplore,
				loadSearch,
				loadSearchProfile,
				loadProfile,
				loadNotifications,
				loadChat,
			]) {
				load().catch(() => {});
			}
		}, 3000);
		return () => clearTimeout(timer);
	}, [loggedIn]);

	return isLoading ? (
		<Loader />
	) : (
		<Router>
			<ErrorBoundary>
				<Suspense fallback={<Loader />}>
					<Routes>
						<Route
							element={
								<ProtectedRoute
									isAuthenticated={!loggedIn}
									redirect="/explore"
								/>
							}
						>
							<Route path="/" element={<Home />} />
							<Route path="/login" element={<Login />} />
							<Route path="/verify/:id" element={<Verify />} />
							<Route path="/how-it-works" element={<HowItWorks />} />
						</Route>
						<Route
							element={
								<ProtectedRoute isAuthenticated={loggedIn} redirect="/login">
									<SocketProvider />
								</ProtectedRoute>
							}
						>
							<Route path="/explore" element={<Explore />} />
							<Route path="/guide" element={<UserGuide />} />
							<Route path="/search" element={<Search />} />
							<Route path="/profile/:id" element={<SearchProfile />} />
							<Route path="/profile" element={<Profile />} />
							<Route path="/notifications" element={<Notifications />} />
							<Route path="/chat" element={<Chat />} />
							<Route path="/chat/:chatId" element={<OpenChat />} />
						</Route>
						<Route path="/forgot-password" element={<ForgotPassword />} />
						<Route path="/reset-password" element={<ResetPassword />} />
						<Route path="*" element={<NotFound />} />
					</Routes>
				</Suspense>
			</ErrorBoundary>
			<Toaster position="bottom-center" />
		</Router>
	);
};

export default App;
