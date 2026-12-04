import { Logger, Level } from "../src/index.ts";

const logger: Logger = new Logger({
	level: Level.DEBUG,
	moduleName: "Example",
	colors: "auto",
	showTimestamp: { format: "iso", timeZone: "UTC" },
});

logger.debug("Details", { ready: true });
logger.info("Listening on %d", 3000);
logger.warn("Cache is unavailable");
logger.error(new Error("Example error"));
