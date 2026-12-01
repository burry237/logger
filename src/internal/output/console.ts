import type { Level } from "../../types/enums.ts";
import type { ColorMode, LogEntry, LogSink } from "../../types/logger.ts";
import { createLevelColorizer } from "./colors.ts";
import { formatHeader } from "./header.ts";
import { formatConsoleArguments } from "./arguments.ts";

/** Default console-based output destination. */
export class ConsoleSink implements LogSink {
	#label: (level: Level) => string;

	constructor(colors: ColorMode = "auto") {
		this.#label = createLevelColorizer(colors);
	}

	write(entry: LogEntry): void {
		console[entry.level](...formatConsoleArguments(formatHeader(entry, this.#label), entry.args));
	}
}
