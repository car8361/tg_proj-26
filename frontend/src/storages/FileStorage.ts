/*import {useSyncExternalStore} from "react";
import z from "zod";

const FileStorageInterfaceZod = z.object({
	name: z.string(),
	size: z.string(),
	message_id: z.string(),
})

export type FileStorageInterface = z.infer<typeof FileStorageInterfaceZod>;

const files: FileStorageInterface[] = [];
const listeners = new Set<() => void>();

export const appendFiles = (files: []) => {

}

export const findAndMergeFiles = (files: FileStorageInterface[]) => {}

const subscribe = (l: () => void) => {
	listeners.add(l);
	return () => {
		listeners.delete(l);
	}
}

const onStorageChange = () => {
	return files;
}

export const useFileStorage = () => {
	return useSyncExternalStore(subscribe, onStorageChange);
}*/