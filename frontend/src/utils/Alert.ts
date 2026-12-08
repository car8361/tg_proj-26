import alert, {type alertStructure, useAlert} from "../Alert.tsx";

export enum AlertEnum {
	ERROR,
	WARNING,
	INFO
}
export type GetAlert = (setAlert: React.Dispatch<React.SetStateAction<alertStructure[]>>) => void;
export type ReturnAlert = (header: string, type: AlertEnum, description: string) => void;
export const getTanstackAlerts = () => {
	const { setAlerts } = useAlert();
	return (header: string, type: AlertEnum, description: string) => {
		console.log("SETTING ALERTS: ", {header, type, description});
		setAlerts(v => [{header, type, description}, ...v])
	}
}