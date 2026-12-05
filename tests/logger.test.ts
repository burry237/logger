import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { Logger, Level, type LogEntry, type LogSink } from "../src/index.ts";
import { createTimestampFormatter } from "../src/internal/timestamp.ts";
import { getFileNameFromPath } from "../src/internal/fs.ts";
import { createLevelColorizer } from "../src/internal/output/colors.ts";
import { formatConsoleArguments } from "../src/internal/output/arguments.ts";
import { ConsoleSink } from "../src/internal/output/console.ts";

afterEach(() => {
	mock.restore();
});

test("default level is INFO and timestamps are enabled", () => {
	const logger = new Logger();
	expect(logger.level).toBe(Level.INFO);
	expect(logger.showTimestamp).toBe(true);
});

test("severity filtering and native console arguments", () => {
	const debug = spyOn(console, "debug").mockImplementation(() => {});
	const info = spyOn(console, "info").mockImplementation(() => {});
	const warn = spyOn(console, "warn").mockImplementation(() => {});
	const error = spyOn(console, "error").mockImplementation(() => {});
	const logger = new Logger({
		level: Level.WARN,
		showTimestamp: false,
		moduleName: "App",
		prefix: "test",
		colors: false,
	});
	logger.debug("hidden");
	logger.info("hidden");
	logger.warn("visible");
	const failure = new Error("failure");
	logger.error(failure);
	expect(debug).not.toHaveBeenCalled();
	expect(info).not.toHaveBeenCalled();
	expect(warn).toHaveBeenCalledTimes(1);
	expect(warn).toHaveBeenCalledWith("[WARN] [App] test visible");
	expect(error).toHaveBeenCalledTimes(1);
	expect(error).toHaveBeenCalledWith("%s", "[ERROR] [App] test", failure);
});

test("ISO and Unix timestamps describe the same instant", () => {
	const date = new Date("2026-11-25T05:39:34.338Z");
	expect(createTimestampFormatter({ format: "iso", timeZone: "UTC" })?.(date)).toBe(date.toISOString());
	expect(createTimestampFormatter({ format: "iso", timeZone: "America/Guayaquil" })?.(date)).toBe("2026-11-25T00:39:34.338-05:00");
	expect(createTimestampFormatter({ format: "unix" })?.(date)).toBe(String(date.getTime()));
	expect(new Logger({ showTimestamp: false }).getTimestamp()).toBe("");
});

test("module names support paths and URLs", () => {
	expect(getFileNameFromPath("/app/main.ts")).toBe("main");
	expect(getFileNameFromPath("C:\\app\\main.ts")).toBe("main");
	expect(getFileNameFromPath("file:///app/my%20module.ts?version=1")).toBe("my module");
	expect(new Logger({ moduleName: "override", moduleUrl: "file:///app/main.ts" }).moduleName).toBe("override");
});

test("all levels obey the severity threshold", () => {
	const levels: Level[] = [Level.DEBUG, Level.INFO, Level.WARN, Level.ERROR];
	for (const [index, level] of levels.entries()) {
		const logger = new Logger({ level });
		for (const [candidateIndex, candidate] of levels.entries()) {
			expect(logger.isEnabled(candidate)).toBe(candidateIndex >= index);
		}
	}
});

test("custom sinks receive structured entries and unmodified objects", () => {
	const entries: LogEntry[] = [];
	const sink: LogSink = {
		write(entry: LogEntry): void {
			entries.push(entry);
		},
	};
	const logger = new Logger({ sink, level: Level.WARN, showTimestamp: false, moduleName: "API" });
	const payload = { ok: false };
	logger.info("hidden");
	logger.log(Level.ERROR, "Failure:", payload);
	expect(entries).toHaveLength(1);
	expect(entries[0]).toStrictEqual({
		level: Level.ERROR,
		timestamp: null,
		moduleName: "API",
		prefix: "",
		args: ["Failure:", payload],
	});
	expect(entries[0]?.args[1]).toBe(payload);
});

test("color mode can be forced or disabled", () => {
	expect(createLevelColorizer(false)(Level.ERROR, "[ERROR]")).toBe("[ERROR]");
	expect(createLevelColorizer(true)(Level.ERROR, "[ERROR]")).toMatch(/\x1b\[31m\[ERROR\]\x1b\[39m/);
});

test("console colors timestamp and module name according to severity", () => {
	const levels = [
		[Level.DEBUG, 90],
		[Level.INFO, 36],
		[Level.WARN, 33],
		[Level.ERROR, 31],
	] as const;
	const timestamp = "2026-11-25T05:39:34.338Z";
	for (const [level, code] of levels) {
		const output = spyOn(console, level).mockImplementation(() => {});
		const entry: LogEntry = {
			level,
			timestamp,
			moduleName: "App",
			prefix: "test",
			args: ["message"],
		};
		const header = `[${timestamp}] [${level.toUpperCase()}] [App]`;
		new ConsoleSink(true).write(entry);
		expect(output).toHaveBeenLastCalledWith(`\x1b[${code}m${header}\x1b[39m test message`);
		new ConsoleSink(false).write(entry);
		expect(output).toHaveBeenLastCalledWith(`${header} test message`);
		new ConsoleSink(true).write({ ...entry, timestamp: null, moduleName: "", prefix: "" });
		expect(output).toHaveBeenLastCalledWith(`\x1b[${code}m[${level.toUpperCase()}]\x1b[39m message`);
	}
});

test("console formatting protects metadata and preserves placeholders", () => {
	expect(formatConsoleArguments("[INFO] 100%", ["Port %d", 3000])).toStrictEqual(["[INFO] 100%% Port %d", 3000]);
	expect(formatConsoleArguments("[INFO]", [])).toStrictEqual(["[INFO]"]);
});

test("DEBUG is opt-in and recognizes disabled values", () => {
	const previous = Bun.env.DEBUG;
	try {
		Bun.env.DEBUG = "true";
		expect(new Logger().level).toBe(Level.INFO);
		expect(new Logger({ useDebugEnv: true, level: Level.ERROR }).level).toBe(Level.DEBUG);
		for (const value of ["", " FALSE ", "off", "0"]) {
			Bun.env.DEBUG = value;
			expect(new Logger({ useDebugEnv: true }).level).toBe(Level.INFO);
		}
	} finally {
		if (previous === undefined) delete Bun.env.DEBUG;
		else Bun.env.DEBUG = previous;
	}
});

test("timestamp defaults and daylight saving offsets", () => {
	expect(new Logger({ showTimestamp: { timeZone: "UTC" } }).showTimestamp).toBe(true);
	const formatter = createTimestampFormatter({ format: "iso", timeZone: "America/New_York" });
	expect(formatter?.(new Date("2026-01-01T12:00:00.000Z"))).toBe("2026-01-01T07:00:00.000-05:00");
	expect(formatter?.(new Date("2026-07-01T12:00:00.000Z"))).toBe("2026-07-01T08:00:00.000-04:00");
});

test("explicit 24-hour time never displays midnight as 24:00", () => {
	const formatter = createTimestampFormatter({
		format: "time", locale: "en-US", timeZone: "UTC", timeFormat: "24-hour",
	});
	expect(formatter?.(new Date("2026-01-01T00:00:00Z"))).toBe("00:00:00");
});

test("unknown and inherited property names are not valid severity levels", () => {
	const logger = new Logger();
	for (const level of ["unknown", "constructor", "__proto__"]) {
		expect(logger.isEnabled(level as Level)).toBe(false);
	}
});
