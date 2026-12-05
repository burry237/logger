import { Level } from "../types/enums.ts";
import type { LoggerOptions } from "../types/options.ts";
import { isDebugEnvEnabled } from "./env.ts";

const severity: Readonly<Record<Level, number>> = {
	[Level.DEBUG]: 0,
	[Level.INFO]: 1,
	[Level.WARN]: 2,
	[Level.ERROR]: 3,
};

/** Checks whether a level meets the configured severity threshold. */
export function isEnabled(minimum: Level, level: Level): boolean {
	return Object.hasOwn(severity, level) && Object.hasOwn(severity, minimum)
		&& severity[level] >= severity[minimum];
}

/** Resolves the configured level, optionally honoring DEBUG. */
export function resolveLevel(options: LoggerOptions): Level {
	return options.useDebugEnv && isDebugEnvEnabled()
		? Level.DEBUG
		: options.level ?? Level.INFO;
}
