import type { LoggerTimestamp } from "../types/options.ts";
import { createIsoFormatter } from "./timestamp/iso.ts";
import { createLocalizedFormatter } from "./timestamp/localized.ts";

export type TimestampFormatter = (date: Date) => string;

/** Selects and caches a formatter according to the timestamp configuration. */
export function createTimestampFormatter(
	config: boolean | LoggerTimestamp = true,
): TimestampFormatter | null {
	if (config === false) return null;
	const options: LoggerTimestamp = config === true ? { format: "iso" } : config;
	switch (options.format ?? "iso") {
		case "unix":
			return (date: Date): string => String(date.getTime());
		case "iso":
			return createIsoFormatter(options.timeZone);
		case "time":
		case "datetime":
			return createLocalizedFormatter(options);
		default:
			throw new RangeError("Unsupported timestamp format");
	}
}
