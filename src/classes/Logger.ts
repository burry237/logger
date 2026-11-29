import { isDebugEnvEnabled } from "../internal/env.ts";
import { getFileNameFromPath } from "../internal/fs.ts";
import {
	createTimestampFormatter,
	type TimestampFormatter,
} from "../internal/timestamp.ts";

import { Level } from "../types/enums.ts";
import type { LoggerOptions } from "../types/options.ts";

export class Logger {
	moduleName: string;
	prefix: string;
	level: Level;
	private readonly formatter: TimestampFormatter | null;

	constructor(options?: LoggerOptions) {
		this.level = options?.level ?? Level.INFO;
		this.prefix = options?.prefix ?? "";

		if (options?.useDebugEnv && isDebugEnvEnabled()) {
			this.level = Level.DEBUG;
		}

		this.moduleName =
			options?.moduleName ??
			(options?.moduleUrl ? getFileNameFromPath(options.moduleUrl) : "");

		this.formatter = createTimestampFormatter(options?.showTimestamp);
	}

	get showTimestamp(): boolean {
		return this.formatter !== null;
	}

	getTimestamp(): string {
		return this.formatter?.(new Date()) ?? "";
	}

	addLogger () {
		
	}
}