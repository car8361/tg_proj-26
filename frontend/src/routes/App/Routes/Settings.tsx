import {useMutationDisplayName, useQueryMe} from "../../../queries/me/queries.ts";
import {ChevronLeft, Search, User, X, Check} from "lucide-react";
import React, {useEffect, useReducer, useRef, useState} from "react";
import {useNavigate} from "react-router";
import type {MeData} from "../../../queries/me/types.ts";
import {getTanstackAlerts} from "../../../utils/Alert.ts";
import {useMutationPicture} from "../../../queries/me/mutations.ts";
import {useMutationImageCloudflare} from "../../../queries/cloudflare/mutations.ts";

export function Settings() {
	const [activeChanges, setActiveChanges] = useState<string[]>([]);

	const navigate = useNavigate();
	const {data: meData, isLoading: meLoading} = useQueryMe();
	const displaySet = useRef(false);
	const [displayName, setDisplayName] = useState("");

	const {mutate: displayMutate, isError: displayError, isSuccess: displaySuccess} = useMutationDisplayName();

	useEffect(() => {
		if (meLoading) return;
		if (!displaySet.current) {setDisplayName(meData?.display_name ?? ""); displaySet.current = true};
	}, [meLoading]);

	return meLoading ? (
			<div className="flex flex-1 flex-row min-h-dvh w-full bg-gray-100">
				<Spinner className={`w-20 lg:w-50 self-center mx-auto`}/>
			</div>
			) : (
		<div className="flex flex-1 flex-col min-h-dvh w-full min-w-0">
			<div className="flex md:hidden h-10 bg-gray-100">
				<button className="cursor-pointer bg-white group transition-all duration-150 px-2 rounded-r-full lg:hidden" onClick={() => {navigate("/chats");}}>
					<ChevronLeft className="size-10 group-hover:-translate-x-1" />
				</button>
			</div>
			<div className="flex flex-1 flex-row min-w-0">
				<div className="hidden lg:flex w-50 flex-col bg-gray-100 min-w-0">
					<div className="flex w-full flex-row items-start p-1">
						<div className="flex flex-row w-full flex-1 bg-gray-50 border border-gray-200 rounded-xl">
							<input placeholder="search" className={`
								outline-none px-2 text-2xl min-w-0
							`}></input>
							<button className="flex flex-1 cursor-pointer p-1">
								<Search className="min-w-0 shrink-0 lg:size-8" />
							</button>
						</div>
					</div>
					<div className="p-1">
						<button className={`
						flex flex-row bg-white  w-full border-gray-200
						rounded-xl text-2xl cursor-pointer transition-all duration-150 hover:bg-gray-50
						p-1
						`}>
							<User className="shrink-0 lg:size-8" />
							<span className="px-2 py-auto">Profile</span>
						</button>
					</div>
				</div>
				<div className="flex flex-1 flex-col min-w-0">
					<div className="flex flex-1 flex-col items-start lg:flex-row w-[90%] mx-auto mt-5 gap-5 h-auto min-w-0">
						<h1 className="text-3xl border-l border-l-8 border-l-blue-500 h-fit pl-4">Profile</h1>
						<div className="flex flex-row w-full min-w-0">
							<ProfileChanger meData={meData} />
							<div className="flex flex-1 flex-col mt-5 min-w-0">
								{displayError && (
									<p className="text-gray-500">Error occured</p>
								)}
								{displaySuccess && (
									<p className="text-gray-500">Display name changed!</p>
								)}
								<input placeholder="display_name123"
									   className={`
									   font-bold text-2xl lg:text-3xl outline-none border border-gray-300 px-2 rounded-xl
									   min-w-0 truncate shrink
									   `}
									   value={displayName} onChange={(e) => {setDisplayName(e.currentTarget.value)}}
									onBlur={() => displayName.length > 0 && displayMutate({display_name: displayName, description: ""})}
								/>
								<h2 className="text-2xl truncate">@{meData?.username}</h2>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}

function Spinner({className} : {className?: string}) {
	return (
		<div className={`
		aspect-square rounded-full bg-transparent
		border border-gray-300 animate-spin
		border-t-blue-500 ${className}
		`}/>
	)
}

function ProfileChanger({meData}: {meData: MeData | undefined}) {
	const [, forceUpdate] = useReducer((x: number) => x + 1, 0);
	const image = useRef<File | null>(null);
	const [imageX, setImageX] = useState<number>(0);
	const [imageY, setImageY] = useState<number>(0);
	const uploadImage = () => {
		const imageInput = document.createElement("input");
		imageInput.id = "IMAGE_INPUT"
		const remove = () => document.getElementById("IMAGE_INPUT")?.remove();
		imageInput.type = "file";
		imageInput.accept = "image/*";
		imageInput.onchange = async (e) => {
			if (!imageInput?.files || !(imageInput?.files[0] instanceof File)) {
				return remove();
			}
			image.current = imageInput.files[0];
			const bitmap = await createImageBitmap(imageInput.files[0]);
			setImageX(bitmap.width);
			setImageY(bitmap.height);
			console.log(imageInput.files[0]);
			return remove();
		}
		imageInput.oncancel = (e) => {
			return remove();
		};
		imageInput.click();
	}

	const discardChange = () => {
		image.current = null;
	}

	const mouseDown = useRef(false);
	const imageRef = useRef<HTMLImageElement>(null);
	const borderRef = useRef<HTMLDivElement>(null);
	const [imagePos, setImagePos] = useState<{ x: number, y: number }>({x: 0,y: 0});
	const startImagePos = useRef<{ x: number, y: number }>({x: 0,y: 0});
	const mouseDownPosition = useRef<{ x: number, y: number }>({x: 0,y: 0});

	const [scale, setScale] = useState(1);

	const imageMut = useMutationPicture();
	const cloudflareMut = useMutationImageCloudflare();

	const pfpRef = useRef<HTMLImageElement>(null);

	const onConfirm = async () => {
		if (!imageRef.current || !borderRef.current) return;
		const finalSize = 512;
		const borderRect = borderRef.current.getBoundingClientRect();
		const imageRect = imageRef.current.getBoundingClientRect();
		const canvas = document.createElement("canvas");
		canvas.width = finalSize;
		canvas.height = finalSize;
		const ratio = imageRef.current.naturalWidth / imageRect.width;
		const ctx = canvas.getContext("2d");
		const sx = (borderRect.left - imageRect.left) * ratio;
		const sy = (borderRect.top - imageRect.top) * ratio;
		const sw = borderRect.width * ratio;
		const sh = borderRect.height * ratio;
		console.log("NEW CODEEEEEEEEEEEEEEEEEEe")
		console.log(`DRAWING CANVAS WITH VALUES:${
			[imageRef.current,
				imageRect.x,
				imageRect.y,
				imageRect.width,
				imageRect.height,
				borderRect.x,
				borderRect.y,
				borderRect.width,
				borderRect.height].map((v) => `${v}`)}
			`)
		ctx?.drawImage(
			imageRef.current,
			sx,
			sy,
			sw,
			sh,
			0,
			0,
			512,
			512,
		);
		canvas.toBlob(async (b) => {
			console.log("CALLBACK RUNNING")
			image.current = null;
			forceUpdate();
			if (!b) {console.log("BLOB NULL"); return;}
			const presigned = await imageMut.mutateAsync(b.size);
			if (!pfpRef.current) {console.log("IMAGE REF CURREWNT MISSING"); return;}
			pfpRef.current.src = URL.createObjectURL(b);
			console.log("FORCE UPDATE")
			forceUpdate();
			await cloudflareMut.mutateAsync({presigned: presigned, file: b});

		}, "image/png", 1);
	}

	const onDiscard = () => {
		image.current = null;
	}

	return (
		<>
			<div>
				<img src={pfpRef.current ? pfpRef.current.src : meData?.picture} className="aspect-square rounded-full h-25 lg:h-50 p-2 cursor-pointer hover:opacity-75"
					 onClick={uploadImage}
					 ref={pfpRef}
				/>
				{image && (
					<div className="flex flex-row justify-evenly">
						<button className="bg-red-500 text-white" onClick={discardChange}><X/></button>
						<button className="bg-green-500 text-white"><Check /></button>
					</div>
				)}
			</div>
			{image.current !== null && (
				<div className="z-99 fixed flex flex-col w-full h-full bg-black top-0 left-0">
					<p className="mx-auto text-white font-bold">Choose the image placement</p>
					<div className={`
						absolute bottom-0  w-full z-1 flex gap-1 p-1
						*:text-center *:rounded-md *:font-bold *:text-white *:cursor-pointer *:max-w-[200px] *:lg:max-w-[400px] *:lg:text-4xl
						`}>
						<button className="flex-1 bg-red-500 ml-auto" onClick={() => onDiscard()}>
							Discard
						</button>
						<button className="flex-1 bg-green-500 mr-auto" onClick={() => onConfirm()}>
							Confirm
						</button>
					</div>
					<div>
						<img src={URL.createObjectURL(image.current)} draggable={false} className="overflow-hidden max-w-none select-none"
							 style={{width: imageX, height: imageY, transform: `translate(${imagePos.x}px, ${imagePos.y}px) scale(${scale})`}}
							 onPointerDown={(e) => {
								 console.log("DOWN");
								 if (mouseDown.current) return;
								 console.log("DOWN RLLY")
								 e.preventDefault();
								 document.body.style.cursor = "grabbing";
								 startImagePos.current = imagePos;
								 mouseDownPosition.current = ({x: e.clientX, y: e.clientY});
								 mouseDown.current = true;
								 e.currentTarget.setPointerCapture(e.pointerId);
							 }}
							 onPointerUp={(e) => {
								 console.log("UP")
								 if (!mouseDown.current) return;
								 console.log("UP RLLY")
								 startImagePos.current = {x: 0, y: 0};
								 e.preventDefault();
								 document.body.style.cursor = "";
								 mouseDown.current = false;
							 }}
							 onPointerMove={(e) => {
								 e.preventDefault();
								if (!mouseDown.current) return;
								setImagePos({x: e.clientX - mouseDownPosition.current.x + startImagePos.current.x, y: e.clientY - mouseDownPosition.current.y + startImagePos.current.y});
							 }}
							 ref={imageRef}
						/>
						<div className="pointer-events-none fixed top-1/2 left-1/2 border-4 border-white rounded-full w-[512px] aspect-square -translate-1/2 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"
							ref={borderRef}
						/>
					</div>
					<input type="range" min={0.025} max={2.5} step={0.025} value={scale} onChange={(e) => setScale(Number(e.currentTarget.value))}
						className="fixed right-5 bottom-10 [writing-mode:vertical-lr] [direction:rtl]"
					/>
				</div>
			)}
		</>
	)
}

function Scale({height, setScale} : {height: number, setScale: React.Dispatch<React.SetStateAction<number>>}) {
	const maxValue = 2;
	const midValue = 1;
	const minValue = 0.5;
	const dotHeight = 20;
	const mouseDown = useRef(false);
	const startY = useRef(0); //start of cursor Y
	const [sliderYStart, setSliderYStart] = useState(1/2 * height);
	const [sliderY, setSliderY] = useState(height/2); //slider Y position
	const scaleRef = useRef<HTMLDivElement>(null);
	return (
		<div className={`fixed bottom-5 right-5 border border-black border-1`}
			style={{height: `${height}px`}}
		>
			<div draggable={false} className="absolute bg-white aspect-square rounded-full top-0 left-0 cursor-pointer -translate-x-1/2"
				 style={{
					 transform: `translateY(${sliderY - dotHeight/2}px)`,
					 height: `${dotHeight}px`
				 }}
			     onPointerDown={(e) => {
					 if (mouseDown.current) return;
					 console.log("SETTING TRUE");
					 document.body.style.cursor = "grabbing";
					 mouseDown.current = true;
					 startY.current = e.clientY;
					 setSliderYStart(sliderY);
					 e.currentTarget.setPointerCapture(e.pointerId);
				 }}
				 onPointerUp={(e) => {
					 if (!mouseDown.current) return;
					 console.log("UNSETTING TRUE");
					 document.body.style.cursor = "";
					 mouseDown.current = false;
				 }}
				 onPointerMove={(e) => {
					 if (!mouseDown.current || !scaleRef.current) return;
					 console.log("MOVING");
					 const change = e.clientY - startY.current;
					 console.log("CHANGE IS: ", change);
					 console.log("NEWPOS: ", sliderY + change, "SLIDER Y", sliderY);
					 const rect = scaleRef.current.getBoundingClientRect();
					 let newPos = sliderYStart + change;
					 if (newPos > (rect.bottom - rect.top)) {
						 return setSliderY(rect.bottom - rect.top);
					 }
					 if (newPos < 0) {
						 return setSliderY(0);
					 }
					 if (newPos <= height/2) {
						 const nh = height / 2;
						 const diff = maxValue - midValue;
						 setScale(midValue + (diff * (newPos / nh)))
					 } else {
						 const nh = height / 2;
						 const diff = midValue - minValue;
						 setScale(midValue - (diff * (newPos / nh)))
					 }
					 setSliderY(newPos);
				 }}
			/>
			<div className="bg-black border border-black h-full rounded-full" ref={scaleRef}/>
		</div>
	)
}

export default Settings;