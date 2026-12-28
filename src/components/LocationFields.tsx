import { FormControl, Box, InputLabel, MenuItem, Select } from "@mui/material";
import { ReactNode, useEffect, useId, useState } from "react";
import countries from "virtual:countries";

type State = { code: string; name: string; cities: string[] };

export const DEFAULT_COUNTRY = "IN";
export const DEFAULT_STATE = "DL";
// Shown until the list arrives, so the field is never blank at first.
const placeholder: State[] = [{ code: "DL", name: "Delhi", cities: [] }];

const loaded = new Map<string, Promise<State[]>>();

const loadStates = (country: string) => {
	let states = loaded.get(country);
	if (!states) {
		states = fetch(`/geo/${country}.json`, {
			signal: AbortSignal.timeout(15_000),
		}).then((res) => {
			if (!res.ok) throw new Error("Could not load cities");
			return res.json() as Promise<State[]>;
		});
		states.catch(() => loaded.delete(country));
		loaded.set(country, states);
	}
	return states;
};

const Field = ({
	label,
	value,
	onChange,
	children,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	children: ReactNode;
}) => {
	const id = useId();
	return (
		<FormControl fullWidth>
			<InputLabel id={id}>{label}</InputLabel>
			<Select
				labelId={id}
				value={value}
				label={label}
				onChange={(e) => onChange(e.target.value)}
			>
				{children}
			</Select>
		</FormControl>
	);
};

const LocationFields = ({
	city,
	setCity,
	margin,
	lastMargin,
}: {
	city: string;
	setCity: (city: string) => void;
	margin: object;
	lastMargin: object;
}) => {
	const [country, setCountry] = useState(DEFAULT_COUNTRY);
	const [state, setState] = useState(DEFAULT_STATE);
	const [states, setStates] = useState<State[]>(placeholder);

	useEffect(() => {
		let current = true;
		loadStates(country)
			.then((list) => current && setStates(list))
			.catch(() => {});
		return () => {
			current = false;
		};
	}, [country]);

	const cities = [
		...new Set(states.find(({ code }) => code === state)?.cities),
	];

	return (
		<>
			<Box sx={margin}>
				<Field
					label="Country"
					value={country}
					onChange={(value) => {
						setCountry(value);
						setStates([]);
						setState("");
						setCity("");
					}}
				>
					{countries.map(({ code, name }) => (
						<MenuItem key={code} value={code}>
							{name}
						</MenuItem>
					))}
				</Field>
			</Box>

			<Box sx={margin}>
				<Field
					label="State"
					value={states.some(({ code }) => code === state) ? state : ""}
					onChange={(value) => {
						setState(value);
						setCity("");
					}}
				>
					{states.map(({ code, name }) => (
						<MenuItem key={code} value={code}>
							{name}
						</MenuItem>
					))}
				</Field>
			</Box>

			<Box sx={lastMargin}>
				<Field
					label="City"
					value={cities.includes(city) ? city : ""}
					onChange={setCity}
				>
					{cities.map((name) => (
						<MenuItem key={name} value={name}>
							{name}
						</MenuItem>
					))}
				</Field>
			</Box>
		</>
	);
};

export default LocationFields;
