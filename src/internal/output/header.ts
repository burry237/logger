import type { Level } from "../../types/enums.ts";
import type { LogEntry } from "../../types/logger.ts";

/** Formats the metadata preceding a message. */
export function formatHeader(entry: LogEntry, label: (level: Level) => string): string {
	return [
		entry.timestamp === null ? "" : `[${entry.timestamp}]`,
		label(entry.level),
		entry.moduleName ? `[${entry.moduleName}]` : "",
		entry.prefix,
	].filter(Boolean).join(" ");
}
