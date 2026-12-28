export const fileFormat = (url = "") => {
	const fileExtension = url.split(".").pop();

	if (
		fileExtension === "mp4" ||
		fileExtension === "ogg" ||
		fileExtension === "webm"
	)
		return "video";

	if (fileExtension === "mp3" || fileExtension === "wav") return "audio";

	if (
		fileExtension === "png" ||
		fileExtension === "jpg" ||
		fileExtension === "jpeg" ||
		fileExtension === "gif"
	)
		return "image";

	return "file";
};

/**
 * Asks Cloudinary for the image at the size it is shown (doubled for sharp
 * screens, never enlarged) and in the best format the browser accepts.
 */
export const transformImage = (url = "", width = 100) =>
	url.includes("res.cloudinary.com") && !url.includes("/upload/f_auto")
		? url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width * 2}/`)
		: url;

export const capitalize = (value = "") =>
	value.charAt(0).toUpperCase() + value.slice(1);

export const getOrSaveFromStorage = ({
	key,
	value,
	get,
}: {
	key: string;
	value?: {
		chatId: string;
		count: number;
	}[];
	get: boolean;
}) => {
	try {
		if (get) return JSON.parse(localStorage.getItem(key) ?? "null");
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage can be blocked or full, and saved data can be damaged
		return null;
	}
};

export function calculateAge(dob: Date) {
	const today = new Date();
	const birthDate = new Date(dob);
	let age = today.getFullYear() - birthDate.getFullYear();
	const monthDifference = today.getMonth() - birthDate.getMonth();

	// Adjust age if the birth date hasn't occurred yet this year
	if (
		monthDifference < 0 ||
		(monthDifference === 0 && today.getDate() < birthDate.getDate())
	) {
		age--;
	}

	return age;
}
