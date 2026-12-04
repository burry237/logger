import { Logger, type LogEntry, type LogSink } from "../src/index.ts";

const entries: LogEntry[] = [];
const sink: LogSink = {
	write(entry: LogEntry): void {
		entries.push(entry);
	},
};

const logger: Logger = new Logger({ sink });
logger.info("Stored in memory", { status: "ok" });
console.log(entries);
