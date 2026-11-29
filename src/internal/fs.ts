import { parse } from "node:path";

export function getFileNameFromPath(path: string): string {
	return parse(path).name;
}
