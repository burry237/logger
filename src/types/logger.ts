/**
 * Contracts for structured log entries and pluggable output.
 *
 * @module
 */
import type { Level } from "./enums.ts";

/** A log message before any output-specific formatting. */
export interface LogEntry {
	/** Severity of the message. */
	readonly level: Level;
	/** Formatted timestamp, or null when timestamps are disabled. */
	readonly timestamp: string | null;
	/** Name of the originating module, or an empty string. */
	readonly moduleName: string;
	/** Custom prefix, or an empty string. */
	readonly prefix: string;
	/** Original message arguments, including objects and errors. */
	readonly args: readonly unknown[];
}

/**
 * Output destination for a log entry. Implement this interface to redirect logs.
 *
 * @example
 * ```ts
 * import { Logger, type LogEntry, type LogSink } from "@burry/logger";
 *
 * const entries: LogEntry[] = [];
 * const sink: LogSink = { write(entry: LogEntry): void { entries.push(entry); } };
 * new Logger({ sink }).info("Saved in memory");
 * ```
 */
export interface LogSink {
	/** Receives an enabled log entry synchronously. */
	write(entry: LogEntry): void;
}

/** Controls ANSI colors in the default console output. */
export type ColorMode = boolean | "auto";
