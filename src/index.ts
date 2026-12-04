/**
 * Lightweight, typed logging for JavaScript and TypeScript.
 *
 * @example
 * ```ts
 * import { Logger, Level } from "@burry/logger";
 *
 * const logger = new Logger({ level: Level.INFO, moduleUrl: import.meta.url });
 * logger.info("Hello!");
 * ```
 *
 * @module
 */
export { Logger } from "./classes/Logger.ts";
export { Level } from "./types/enums.ts";
export type { ColorMode, LogEntry, LogSink } from "./types/logger.ts";
export type {
	LoggerOptions,
	LoggerTimestamp,
	TimestampFormat,
	TimestampLocale,
	TimestampTimeFormat,
	TimestampTimeZone,
} from "./types/options.ts";
