/**
 * Main logger class and public logging API.
 *
 * @module
 */

import { resolveLevel } from "../internal/levels.ts";
import { isEnabled } from "../internal/levels.ts";
import { getFileNameFromPath } from "../internal/fs.ts";
import { createTimestampFormatter, type TimestampFormatter } from "../internal/timestamp.ts";
import { ConsoleSink } from "../internal/output/console.ts";
import { HistorySink } from "../internal/output/history.ts";
import { FileSink } from "../internal/output/file.ts";
import { Level } from "../types/enums.ts";
import type { LoggerOptions } from "../types/options.ts";
import type { LogEntry, LogSink } from "../types/logger.ts";

/**
 * A lightweight logger with configurable severity, timestamps and output.
 *
 * @example
 * ```ts
 * import { Logger, Level } from "@burry/logger";
 *
 * const logger = new Logger({ level: Level.DEBUG, moduleName: "App" });
 * logger.info("Application started");
 * logger.debug("Data:", { ready: true });
 * ```
 */
export class Logger {
	/** Module name displayed in log messages. */
	moduleName: string;
	/** Custom prefix displayed before each message. */
	prefix: string;
	/** Minimum severity required to output a message. */
	level: Level;
	#formatter: TimestampFormatter | null;
	#sink: LogSink;
	#history: HistorySink | null;
	#file: FileSink | null;

	/** Creates a logger with optional configuration. */
	constructor(options: LoggerOptions = {}) {
		this.level = resolveLevel(options);
		this.prefix = options.prefix ?? "";
		this.moduleName = options.moduleName ??
			(options.moduleUrl ? getFileNameFromPath(options.moduleUrl) : "");
		this.#formatter = createTimestampFormatter(options.showTimestamp);
		this.#sink = options.sink ?? new ConsoleSink(options.colors);
		const limit = options.history === true ? 1000 : options.history;
		this.#history = typeof limit === "number" && limit !== 0
			? new HistorySink(limit)
			: null;
		this.#file = options.file === undefined ? null : new FileSink(options.file);
	}

	/** Returns retained entries in chronological order, optionally filtered by exact severity. */
	getHistory(level?: Level): LogEntry[] {
		return this.#history?.getEntries(level) ?? [];
	}

	/** Clears retained entries without affecting the log file. */
	clearHistory(): void {
		this.#history?.clear();
	}

	/** Whether timestamps are enabled. */
	get showTimestamp(): boolean {
		return this.#formatter !== null;
	}

	/** Returns the current timestamp or an empty string when disabled. */
	getTimestamp(): string {
		return this.#formatter?.(new Date()) ?? "";
	}

	/**
	 * Checks whether a message of the supplied severity will be emitted.
	 *
	 * @example
	 * ```ts
	 * if (logger.isEnabled(Level.DEBUG)) logger.debug("Details");
	 * ```
	 */
	isEnabled(level: Level): boolean {
		return isEnabled(this.level, level);
	}

	/**
	 * Logs a message at the supplied severity, preserving its arguments.
	 *
	 * @example
	 * ```ts
	 * logger.log(Level.INFO, "Listening on %d", 3000);
	 * ```
	 */
	log(level: Level, ...args: unknown[]): void {
		if (!this.isEnabled(level)) return;

		const entry: LogEntry = {
			level,
			timestamp: this.showTimestamp ? this.getTimestamp() : null,
			moduleName: this.moduleName,
			prefix: this.prefix,
			args,
		};
		this.#history?.write(entry);
		this.#sink.write(entry);
		this.#file?.write(entry);
	}

	/** Logs diagnostic information. */
	debug(...args: unknown[]): void {
		this.log(Level.DEBUG, ...args);
	}

	/** Logs informational messages. */
	info(...args: unknown[]): void {
		this.log(Level.INFO, ...args);
	}

	/** Logs warnings. */
	warn(...args: unknown[]): void {
		this.log(Level.WARN, ...args);
	}

	/** Logs errors, preserving Error objects. */
	error(...args: unknown[]): void {
		this.log(Level.ERROR, ...args);
	}
}
