import type {MeData} from "../queries/me/types.ts";
import React, {useEffect, useReducer, useRef, useState} from "react";
import {useMutationUserPicture} from "../queries/me/mutations.ts";
import {useMutationImageCloudflare} from "../queries/cloudflare/mutations.ts";
import {Check, X} from "lucide-react";
import {useMutation} from "@tanstack/react-query";
import {useMutationChatPicture, useMutationPatchChat} from "../queries/chats/mutations.ts";

function ProfileChanger({useHook, setOpen, otherData}: {useHook: typeof useMutationUserPicture | typeof useMutationPatchChat, setOpen: React.Dispatch<React.SetStateAction<boolean>>, otherData?: {id: number, name: string}}) {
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
			setOpen(false);
			return remove();
		};
		imageInput.click();
	}

	const mouseDown = useRef(false);
	const imageRef = useRef<HTMLImageElement>(null);
	const borderRef = useRef<HTMLDivElement>(null);
	const [imagePos, setImagePos] = useState<{ x: number, y: number }>({x: 0,y: 0});
	const startImagePos = useRef<{ x: number, y: number }>({x: 0,y: 0});
	const mouseDownPosition = useRef<{ x: number, y: number }>({x: 0,y: 0});

	const [scale, setScale] = useState(1);

	const imageMut = useHook();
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
			image.current = null;
			forceUpdate();
			if (!b) {console.log("BLOB NULL"); return;}
			if (useHook === useMutationPatchChat && !otherData) return;
			const p = otherData ? otherData : {id: 0, name: ""};
			const presigned = await imageMut.mutateAsync({length: b.size, ...p});
			forceUpdate();
			console.log("GONNA FETCH CLOUDFLARE")
			await cloudflareMut.mutateAsync({presigned: presigned, file: b});

		}, "image/png", 1);
		setOpen(false);
	}

	const onDiscard = () => {
		image.current = null;
		setOpen(false);
	}

	useEffect(() => {
		if (image.current) return;
		uploadImage();
	}, [])

	return (
		<>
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

export default ProfileChanger;