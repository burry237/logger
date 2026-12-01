import { test, spyOn, afterEach, mock } from "bun:test";
import assert from "node:assert/strict";
import { Logger, Level, type LogEntry, type LogSink } from "../src/index.ts";
import { createTimestampFormatter } from "../src/internal/timestamp.ts";
import { getFileNameFromPath } from "../src/internal/fs.ts";
import { createLevelColorizer } from "../src/internal/output/colors.ts";
import { formatConsoleArguments } from "../src/internal/output/arguments.ts";

afterEach(() => { mock.restore(); });

test("default level is INFO and timestamps are enabled", () => {
	const logger = new Logger();
	assert.equal(logger.level, Level.INFO);
	assert.equal(logger.showTimestamp, true);
});

test("severity filtering and native console arguments", () => {
	const debug = spyOn(console, "debug").mockImplementation(() => {});
	const info = spyOn(console, "info").mockImplementation(() => {});
	const warn = spyOn(console, "warn").mockImplementation(() => {});
	const error = spyOn(console, "error").mockImplementation(() => {});
	const logger = new Logger({ level: Level.WARN, showTimestamp: false, moduleName: "App", prefix: "test", colors: false });
	logger.debug("hidden");
	logger.info("hidden");
	logger.warn("visible");
	const failure = new Error("failure");
	logger.error(failure);
	assert.equal(debug.mock.calls.length, 0);
	assert.equal(info.mock.calls.length, 0);
	assert.deepEqual(warn.mock.calls[0], ["[WARN] [App] test visible"]);
	assert.deepEqual(error.mock.calls[0], ["%s", "[ERROR] [App] test", failure]);
});

test("ISO and Unix timestamps describe the same instant", () => {
	const date = new Date("2026-11-25T05:39:34.338Z");
	assert.equal(createTimestampFormatter({ format: "iso", timeZone: "UTC" })?.(date), date.toISOString());
	assert.equal(createTimestampFormatter({ format: "iso", timeZone: "America/Guayaquil" })?.(date), "2026-11-25T00:39:34.338-05:00");
	assert.equal(createTimestampFormatter({ format: "unix" })?.(date), String(date.getTime()));
	assert.equal(new Logger({ showTimestamp: false }).getTimestamp(), "");
});

test("module names support paths and URLs", () => {
	assert.equal(getFileNameFromPath("/app/main.ts"), "main");
	assert.equal(getFileNameFromPath("C:\\app\\main.ts"), "main");
	assert.equal(getFileNameFromPath("file:///app/my%20module.ts?version=1"), "my module");
	assert.equal(new Logger({ moduleName: "override", moduleUrl: "file:///app/main.ts" }).moduleName, "override");
});

test("all levels obey the severity threshold", () => {
	const levels: Level[] = [Level.DEBUG, Level.INFO, Level.WARN, Level.ERROR];
	for (const [index, level] of levels.entries()) {
		const logger = new Logger({ level });
		for (const [candidateIndex, candidate] of levels.entries()) {
			assert.equal(logger.isEnabled(candidate), candidateIndex >= index);
		}
	}
});

test("custom sinks receive structured entries and unmodified objects", () => {
	const entries: LogEntry[] = [];
	const sink: LogSink = { write(entry: LogEntry): void { entries.push(entry); } };
	const logger = new Logger({ sink, level: Level.WARN, showTimestamp: false, moduleName: "API" });
	const payload = { ok: false };
	logger.info("hidden");
	logger.log(Level.ERROR, "Failure:", payload);
	assert.equal(entries.length, 1);
	assert.deepEqual(entries[0], {
		level: Level.ERROR, timestamp: null, moduleName: "API", prefix: "",
		args: ["Failure:", payload],
	});
	assert.equal(entries[0].args[1], payload);
});

test("color mode can be forced or disabled", () => {
	assert.equal(createLevelColorizer(false)(Level.ERROR), "[ERROR]");
	assert.match(createLevelColorizer(true)(Level.ERROR), /\x1b\[31m\[ERROR\]\x1b\[39m/);
});

test("console formatting protects metadata and preserves placeholders", () => {
	assert.deepEqual(formatConsoleArguments("[INFO] 100%", ["Port %d", 3000]), ["[INFO] 100%% Port %d", 3000]);
	assert.deepEqual(formatConsoleArguments("[INFO]", []), ["[INFO]"]);
});

test("DEBUG is opt-in and recognizes disabled values", () => {
	const previous = process.env.DEBUG;
	try {
		process.env.DEBUG = "true";
		assert.equal(new Logger().level, Level.INFO);
		assert.equal(new Logger({ useDebugEnv: true, level: Level.ERROR }).level, Level.DEBUG);
		for (const value of ["", " FALSE ", "off", "0"]) {
			process.env.DEBUG = value;
			assert.equal(new Logger({ useDebugEnv: true }).level, Level.INFO);
		}
	} finally {
		if (previous === undefined) delete process.env.DEBUG;
		else process.env.DEBUG = previous;
	}
});

test("timestamp defaults and daylight saving offsets", () => {
	assert.equal(new Logger({ showTimestamp: { timeZone: "UTC" } }).showTimestamp, true);
	const formatter = createTimestampFormatter({ format: "iso", timeZone: "America/New_York" });
	assert.equal(formatter?.(new Date("2026-01-01T12:00:00.000Z")), "2026-01-01T07:00:00.000-05:00");
	assert.equal(formatter?.(new Date("2026-07-01T12:00:00.000Z")), "2026-07-01T08:00:00.000-04:00");
});
