import type { LoggerTimestamp } from "../../types/options.ts";
import type { TimestampFormatter } from "../timestamp.ts";

/** Formats localized time or date and time using Intl. */
export function createLocalizedFormatter(config: LoggerTimestamp): TimestampFormatter {
	const formatter = new Intl.DateTimeFormat(
		config.locale === "system" ? undefined : config.locale,
		{
			timeZone: config.timeZone === "system" ? undefined : config.timeZone,
			hour12: !config.timeFormat || config.timeFormat === "system"
				? undefined
				: config.timeFormat === "12-hour",
			dateStyle: config.format === "datetime" ? "short" : undefined,
			timeStyle: "medium",
		},
	);
	return (date: Date): string => formatter.format(date);
}
