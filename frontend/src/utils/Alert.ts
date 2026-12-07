import alert, {type alertStructure} from "../Alert.tsx";

export enum AlertEnum {
	ERROR,
	WARNING,
	INFO
}
export type GetAlert = (setAlert: React.Dispatch<React.SetStateAction<alertStructure[]>>) => void;
export type ReturnAlert = (header: string, type: AlertEnum, description: string) => void;
export const getAlert = (setAlert: React.Dispatch<React.SetStateAction<alertStructure[]>>) => {
	return (header: string, type: AlertEnum, description: string) => {
		console.log("SETTING ALERTS: ", {header, type, description});
		setAlert(v => [{header, type, description}, ...v])
	}
}