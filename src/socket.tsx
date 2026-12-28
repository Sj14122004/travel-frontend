import io, { Socket } from "socket.io-client";
import { server } from "./constants/constants";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
} from "react";
import { addNewMessageAlert } from "./redux/reducers/chatReducer";
import { NEW_MESSAGE_ALERT } from "./constants/events";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { RootState } from "./redux/store";
import { getOrSaveFromStorage } from "./lib/features";

type SocketContextType = Socket | undefined;

const SocketContext = createContext<SocketContextType>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = (): Socket | undefined => useContext(SocketContext);

/** Keeps one live connection open for every page inside it. */
const SocketProvider = () => {
	const socket = useMemo(() => io(`${server}`, { withCredentials: true, autoConnect: false }),
		[]);

	useEffect(() => {
		socket.connect();
		return () => {
			socket.disconnect();
		};
	}, [socket]);

	const dispatch = useDispatch();
	const { newMessagesAlert } = useSelector((state: RootState) => state.chat);

	const newMessagesAlertHandler = useCallback(
		(data: { chatId: string }) => {
			dispatch(addNewMessageAlert(data.chatId));
		},
		[dispatch]
	);

	useEffect(() => {
		socket.on(NEW_MESSAGE_ALERT, newMessagesAlertHandler);

		return () => {
			socket.off(NEW_MESSAGE_ALERT, newMessagesAlertHandler);
		};
	}, [socket, newMessagesAlertHandler]);

	useEffect(() => {
		if (newMessagesAlert && newMessagesAlert[0]?.chatId) {
			getOrSaveFromStorage({
				key: NEW_MESSAGE_ALERT,
				value: newMessagesAlert,
				get: false,
			});
		}
	}, [newMessagesAlert]);

	return (
		<SocketContext.Provider value={socket}>
			<Outlet />
		</SocketContext.Provider>
	);
};

export default SocketProvider;
