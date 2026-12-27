import React from "react";

export function Spinner({isLoading, children, className} : {isLoading: boolean, children?: React.ReactNode, className?: string}) {
	return isLoading ? (
		<div className={`
		aspect-square rounded-full bg-transparent
		border border-gray-300 animate-spin
		border-t-blue-500 ${className}
		`}/>
	) : (
		children
	)
}

export default Spinner;