import type { ColorMode, LogEntry, LogSink } from "../../types/logger.ts";
import { createLevelColorizer, type LevelColorizer } from "./colors.ts";
import { formatHeader } from "./header.ts";
import { formatConsoleArguments } from "./arguments.ts";

/** Default console-based output destination. */
export class ConsoleSink implements LogSink {
	#colorize: LevelColorizer;

	constructor(colors: ColorMode = "auto") {
		this.#colorize = createLevelColorizer(colors);
	}

	write(entry: LogEntry): void {
		console[entry.level](...formatConsoleArguments(formatHeader(entry, this.#colorize), entry.args));
	}
}
