import { posix, win32 } from "node:path";

/** Extracts the module name from a path or URL, without its extension. */
export function getFileNameFromPath(path: string): string {
	// Windows drive paths must not be interpreted as URL schemes.
	if (/^[a-z]:[\\/]/i.test(path) || path.includes("\\")) {
		return win32.parse(path).name;
	}

	try {
		const url = new URL(path);
		const filename = posix.basename(url.pathname);
		return posix.parse(decodeURIComponent(filename)).name;
	} catch {
		return posix.parse(path).name;
	}
}
