import { isDebugEnvEnabled } from "../internal/env.ts";
import { getFileNameFromPath } from "../internal/fs.ts";
import {
	createTimestampFormatter,
	type TimestampFormatter,
} from "../internal/timestamp.ts";

import { Level } from "../types/enums.ts";
import type { LoggerOptions } from "../types/options.ts";

const severity: Record<Level, number> = {
	[Level.DEBUG]: 0,
	[Level.INFO]: 1,
	[Level.WARN]: 2,
	[Level.ERROR]: 3,
};

/** A lightweight console logger with configurable severity and timestamps. */
export class Logger {
	/** Name displayed alongside log messages. */
	moduleName: string;
	/** Custom text displayed before the message. */
	prefix: string;
	/** Minimum severity required to output a message. */
	level: Level;
	private readonly formatter: TimestampFormatter | null;

	/** Creates a logger using the supplied options. */
	constructor(options?: LoggerOptions) {
		this.level = options?.level ?? Level.INFO;
		this.prefix = options?.prefix ?? "";

		if (options?.useDebugEnv && isDebugEnvEnabled()) {
			this.level = Level.DEBUG;
		}

		this.moduleName =
			options?.moduleName ??
			(options?.moduleUrl ? getFileNameFromPath(options.moduleUrl) : "");

		this.formatter = createTimestampFormatter(options?.showTimestamp);
	}

	/** Whether timestamps are enabled. */
	get showTimestamp(): boolean {
		return this.formatter !== null;
	}

	/** Returns the current formatted timestamp, or an empty string. */
	getTimestamp(): string {
		return this.formatter?.(new Date()) ?? "";
	}

	/** Logs a debug message. */
	debug(...args: unknown[]): void {
		this.write(Level.DEBUG, args);
	}

	/** Logs an informational message. */
	info(...args: unknown[]): void {
		this.write(Level.INFO, args);
	}

	/** Logs a warning. */
	warn(...args: unknown[]): void {
		this.write(Level.WARN, args);
	}

	/** Logs an error. */
	error(...args: unknown[]): void {
		this.write(Level.ERROR, args);
	}

	private write(level: Level, args: unknown[]): void {
		if (severity[level] < severity[this.level]) return;

		const header = [
			this.showTimestamp ? `[${this.getTimestamp()}]` : "",
			`[${level.toUpperCase()}]`,
			this.moduleName ? `[${this.moduleName}]` : "",
			this.prefix,
		].filter(Boolean).join(" ");

		// Keep objects and errors intact, and preserve native console formatting.
		// Escape percent signs in the header so they cannot consume arguments.
		const escapedHeader = header.replace(/%/g, "%%");
		if (typeof args[0] === "string" && args.length > 1) {
			console[level](`${escapedHeader} ${args[0]}`, ...args.slice(1));
		} else if (typeof args[0] === "string") {
			console[level](`${header} ${args[0]}`);
		} else if (args.length > 0) {
			console[level]("%s", header, ...args);
		} else {
			console[level](header);
		}
	}
}
