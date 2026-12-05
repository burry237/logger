import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { formatWithOptions, stripVTControlCharacters } from "node:util";
import type { LogEntry, LogSink } from "../../types/logger.ts";
import { formatHeader } from "./header.ts";

/** Appends plain-text log entries to a local file. */
export class FileSink implements LogSink {
	#path: string;

	constructor(path: string | URL) {
		if (typeof path === "string" && !path.trim()) {
			throw new TypeError("Log file path must not be empty");
		}
		if (typeof path !== "string" || /^file:/i.test(path)) {
			const url = typeof path === "string" ? new URL(path) : path;
			if (url.protocol !== "file:") {
				throw new TypeError("Log file URL must use the file: protocol");
			}
			if (url.search || url.hash) {
				throw new TypeError("Log file URL must not contain a query or fragment");
			}
			this.#path = fileURLToPath(url);
		} else {
			// A single-letter scheme can be a Windows drive, including drive-relative paths.
			if (/^[a-z][a-z0-9+.-]*:/i.test(path) && !/^[a-z]:/i.test(path)) {
				throw new TypeError("Log file URL must use the file: protocol");
			}
			this.#path = resolve(path);
		}
	}

	write(entry: LogEntry): void {
		const header = formatHeader(entry, (_level, text) => text);
		const message = entry.args.length
			? formatWithOptions({ colors: false }, entry.args[0], ...entry.args.slice(1))
			: "";
		const line = entry.args.length ? `${header} ${message}` : header;
		mkdirSync(dirname(this.#path), { recursive: true });
		appendFileSync(this.#path, stripVTControlCharacters(line) + "\n", "utf8");
	}
}
