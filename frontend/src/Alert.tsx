import { X } from "lucide-react";
import {createContext, useContext, useEffect, useState} from "react";
import {useFloating} from "@floating-ui/react";
import {AlertEnum} from "./utils/Alert.ts";

export type alertStructure = {type: AlertEnum, header: string, description: string}

export const AlertContext = createContext<{alerts: alertStructure[], setAlerts: React.Dispatch<React.SetStateAction<alertStructure[]>>} | null>(null);

export const useAlert = () => {
	const context = useContext(AlertContext);
	if (!context) {
		throw new Error("Alert context is null");
	}
	return context;
}

function Alert({children}:{children:React.ReactNode}) {
	const [alerts, setAlerts] = useState<alertStructure[]>([]);

	useEffect(() => {
		console.log("Alerts changed, RECV: ", alerts);
	}, [alerts])

	return (
		<AlertContext value={{alerts, setAlerts}}>
			<div className="flex flex-1 flex-col relative overflow-y-hidden">
				{children}
				<div className="absolute top-1 right-1 flex flex-col gap-2 z-9999">
					{alerts.map((alert, index) => (
						<AlertComponent alert={alert} timingMS={4000} key={index} />
					))}
				</div>
			</div>
		</AlertContext>
	)
}

function AlertComponent({alert, timingMS}: {alert: alertStructure, timingMS: number}) {
	const {setAlerts} = useAlert();

	const {header, type, description} = alert;
	console.log("ALERT COMP RECVD: ", alert)

	const color = type === AlertEnum.WARNING ? "orange" : type === AlertEnum.ERROR ? "red" : "black";

	useEffect(() => {
		const id = setTimeout(() => setAlerts(v => v.slice(0, -1)), timingMS);
		return () => clearTimeout(id);
	}, [alert])

	return (
		<div style={{animationDuration: `${timingMS}ms`, border: `solid ${color} 1px`}}
			className={`transition-all
						animate-[dissapear_1s_ease_forwards]
						w-50 lg:w-80 min-w-[150px] lg:min-w-[300px] aspect-4/2 rounded-xl shadow-md
						bg-white/60 backdrop-blur-xs relative
					`}>
			<h2 className={`px-2 w-[80%] border-b mx-auto py-2 text-center ${type !== AlertEnum.INFO && `text-${color}` }`}>{alert.header}</h2>
			<p className={`p-2 text-center text-balance`}>{description}</p>
		</div>
	)
}

//<X className={`absolute right-1 top-1 lg:size-8 ${type != "info" && `${color}` }	`}/>

export default Alert;