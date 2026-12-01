import type { TimestampTimeZone } from "../../types/options.ts";
import type { TimestampFormatter } from "../timestamp.ts";

/** Formats ISO 8601 timestamps, including the offset at the supplied instant. */
export function createIsoFormatter(timeZone?: TimestampTimeZone): TimestampFormatter {
	if (timeZone === "UTC") return (date: Date): string => date.toISOString();

	const formatter = new Intl.DateTimeFormat("en-CA", {
		timeZone: timeZone === "system" ? undefined : timeZone,
		calendar: "iso8601",
		numberingSystem: "latn",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hourCycle: "h23",
		timeZoneName: "longOffset",
	});

	return (date: Date): string => {
		const parts = Object.fromEntries(
			formatter.formatToParts(date).map(({ type, value }) => [type, value]),
		);
		const ms = String(date.getUTCMilliseconds()).padStart(3, "0");
		const offset = parts.timeZoneName === "GMT" ? "Z" : parts.timeZoneName.replace("GMT", "");
		return `${parts.year.padStart(4, "0")}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${ms}${offset}`;
	};
}
