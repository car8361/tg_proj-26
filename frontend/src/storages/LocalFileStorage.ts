import {useSyncExternalStore} from "react";
import {AlertEnum, getTanstackAlerts} from "../utils/Alert.ts";

export interface LocalFileStorageInterface {
	id: string;
	uploaded: boolean;
	name: string;
	file: Blob;
}

const listeners = new Set<() => void>();

const garbageField: LocalFileStorageInterface[] = [];
let files: LocalFileStorageInterface[] = [];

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

export const removeLocalFile = (id: string) => {
	const i = files.findIndex(v => v.id === id);
	if (i === -1) return;
	files.splice(i, 1);
	files = [...files];
	notify();
}

export const removeLocalFileAlert = (id: string) => {
	const i = files.findIndex(v => v.id === id);
	if (i === -1) return;
	files.splice(i, 1);
	files = [...files];
	const Alert = getTanstackAlerts();
	Alert("Something went wrong", AlertEnum.ERROR, "File upload failed")
	notify();
}

export const updateLocalFile = (id: string) => {
	const i = files.findIndex(v => v.id === id);
	if (i === -1) return;
	files[i].uploaded = true;
	files = [...files];
	notify();
}

export const appendLocalFile = (fdata: LocalFileStorageInterface) => {
	files = [...files, fdata];
	notify();
}

export const clearLocalFiles = () => {
	files = garbageField;
	notify();
}

export const useLocalFileStorage = () => {
	return useSyncExternalStore(subscribe, getSnapshot);
}