import type { LevelColorizer } from "./colors.ts";
import type { LogEntry } from "../../types/logger.ts";

/** Formats the metadata preceding a message. */
export function formatHeader(entry: LogEntry, colorize: LevelColorizer): string {
	const metadata = [
		entry.timestamp === null ? "" : `[${entry.timestamp}]`,
		`[${entry.level.toUpperCase()}]`,
		entry.moduleName ? `[${entry.moduleName}]` : "",
	].filter(Boolean).join(" ");

	return [colorize(entry.level, metadata), entry.prefix].filter(Boolean).join(" ");
}
