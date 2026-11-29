import type { LoggerTimestamp } from "../types/options.ts";

export type TimestampFormatter = (date: Date) => string;

export function createTimestampFormatter(
	config: boolean | LoggerTimestamp = true,
): TimestampFormatter | null {
	if (config === false) return null;
	if (config === true) config = { format: "iso" };

	const locale =
		config.locale === "system" ? undefined : config.locale;

	const timeZone =
		config.timeZone === "system" ? undefined : config.timeZone;

	const hour12 =
		!config.timeFormat || config.timeFormat === "system"
			? undefined
			: config.timeFormat === "12-hour";

	switch (config.format) {
		case "unix":
			return (date) => String(date.getTime());

		case "iso": {
			const formatter = new Intl.DateTimeFormat("en-CA", {
				timeZone,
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

			return (date) => {
				const parts = Object.fromEntries(
					formatter.formatToParts(date).map(
						({ type, value }) => [type, value],
					),
				);

				const ms = String(date.getUTCMilliseconds()).padStart(3, "0");

				const offset =
					parts.timeZoneName === "GMT"
						? "Z"
						: parts.timeZoneName.replace("GMT", "");

				return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${ms}${offset}`;
			};
		}

		case "time":
		case "datetime": {
			const formatter = new Intl.DateTimeFormat(locale, {
				timeZone,
				hour12,
				dateStyle: config.format === "datetime" ? "short" : undefined,
				timeStyle: "medium",
			});

			return (date) => formatter.format(date);
		}
	}
}