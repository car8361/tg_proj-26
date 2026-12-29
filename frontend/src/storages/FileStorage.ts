import {useSyncExternalStore} from "react";
import {AlertEnum, getTanstackAlerts} from "../utils/Alert.ts";

export interface FileStorageInterface {
	id: string;
	uploaded: boolean;
	name: string;
	file: Blob;
}

const listeners = new Set<() => void>();

const garbageField: FileStorageInterface[] = [];
let files: FileStorageInterface[] = [];

const notify = () => {
	for (const l of listeners) {
		l();
	}
}

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	}
}

const getSnapshot = () => {
	return files;
}

export const removeFile = (id: string) => {
	const i = files.findIndex(v => v.id === id);
	if (i === -1) return;
	files.splice(i, 1);
	files = [...files];
	notify();
}

export const removeFileAlert = (id: string) => {
	const i = files.findIndex(v => v.id === id);
	if (i === -1) return;
	files.splice(i, 1);
	files = [...files];
	const Alert = getTanstackAlerts();
	Alert("Something went wrong", AlertEnum.ERROR, "File upload failed")
	notify();
}

export const updateFile = (id: string) => {
	const i = files.findIndex(v => v.id === id);
	if (i === -1) return;
	files[i].uploaded = true;
	files = [...files];
	notify();
}

export const appendFile = (fdata: FileStorageInterface) => {
	files = [...files, fdata];
	notify();
}

export const clearFiles = () => {
	files = garbageField;
	notify();
}

export const useFileStorage = () => {
	return useSyncExternalStore(subscribe, getSnapshot);
}