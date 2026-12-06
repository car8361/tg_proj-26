import { X } from "lucide-react";
import {createContext, useContext, useEffect, useState} from "react";
import {useFloating} from "@floating-ui/react";

type alertType = "info" | "warning" | "error";
type alertStructure = {type: alertType, header: string, description: string}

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

	return (
		<AlertContext value={{alerts, setAlerts}}>
			<div className="flex flex-1 flex-row relative">
				{children}
				<div className="absolute top-1 right-1 flex flex-col gap-2">
					{alerts.map((alert, index) => (
						<AlertComponent alert={alert} timingMS={4000} />
					))}
				</div>
			</div>
		</AlertContext>
	)
}

function AlertComponent({alert, timingMS}: {alert: alertStructure, timingMS: number}) {
	const {setAlerts} = useAlert();

	const {header, type, description} = alert;

	const color = type === "warning" ? "orange" : type === "error" ? "red" : "black";

	useEffect(() => {
		const id = setTimeout(() => setAlerts(v => v.slice(0, -1)), timingMS);
		return () => clearTimeout(id);
	}, [alert])

	return (
		<div style={{animationDuration: `${timingMS}ms`, border: `solid ${color} 1px`}}
			className={`transition-all
						animate-[dissapear_1s_ease_forwards]
						w-[15vw] aspect-4/2 rounded-xl shadow-md
						bg-white/60 backdrop-blur-xs relative
					`}>
			<X className={`absolute right-1 top-1 lg:size-8 ${type != "info" && `${color}` }	`}/>
			<h2 className={`px-2 w-[80%] border-b mx-auto py-2 text-center ${type != "info" && `text-${color}` }`}>{alert.header}</h2>
			<p className={`p-2`}>{alert.description}hh</p>
		</div>
	)
}

export default Alert;