import type { Level } from "../../types/enums.ts";
import type { LogEntry, LogSink } from "../../types/logger.ts";

/** Bounded, insertion-ordered history for a single logger. */
export class HistorySink implements LogSink {
	#entries = new Map<number, LogEntry>();
	#next = 0;
	#limit: number;

	constructor(limit: number) {
		if (!Number.isSafeInteger(limit) || limit < 1) {
			throw new RangeError("History limit must be a positive safe integer");
		}
		this.#limit = limit;
	}

	write(entry: LogEntry): void {
		this.#entries.set(this.#next++, { ...entry, args: [...entry.args] });
		if (this.#entries.size > this.#limit) {
			const oldest = this.#entries.keys().next();
			if (!oldest.done) this.#entries.delete(oldest.value);
		}
	}

	getEntries(level?: Level): LogEntry[] {
		return Array.from(this.#entries.values())
			.filter((entry) => level === undefined || entry.level === level)
			.map((entry) => ({ ...entry, args: [...entry.args] }));
	}

	clear(): void {
		this.#entries.clear();
		this.#next = 0;
	}
}
