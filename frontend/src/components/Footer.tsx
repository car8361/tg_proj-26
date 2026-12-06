import {useSearchParams} from "react-router";

const ftl: Record<string, string> = {
	"Contact us": "/contact",
	"Terms & Conditions": "/terms",
	"Privacy Policy": "/privacy",
}

function Footer() {
	const path = window.location.pathname;
	const containsRestricted = path.includes("chats") || path.includes("friends") || path.includes("settings");
	return !containsRestricted && (
		<footer className={`
		flex flex-wrap flex-row py-2
		bg-digital-600 w-full text-white font-bold
		text-[clamp(0.75rem,2.5vw,1rem)]
		`}>
			<div className="flex flex-1 flex-row justify-center gap-4 mx-auto">
				{Object.entries(ftl).map(([name, link]) => (
					<a href={link} className="transition-all duration-150 hover:-translate-y-2">
						{name}
					</a>
				))}
			</div>
		</footer>
	)
}

export default Footer;