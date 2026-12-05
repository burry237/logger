import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { formatWithOptions, stripVTControlCharacters } from "node:util";
import type { LogEntry, LogSink } from "../../types/logger.ts";
import { formatHeader } from "./header.ts";

/** Appends plain-text log entries to a local file. */
export class FileSink implements LogSink {
	#path: string;

	constructor(path: string) {
		if (!path.trim()) throw new TypeError("Log file path must not be empty");
		this.#path = resolve(path);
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
