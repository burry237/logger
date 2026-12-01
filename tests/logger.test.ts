import { test } from "node:test";
import assert from "node:assert/strict";
import { Logger, Level } from "../src/index.ts";
import { createTimestampFormatter } from "../src/internal/timestamp.ts";
import { getFileNameFromPath } from "../src/internal/fs.ts";

test("default level is INFO and timestamps are enabled", () => {
	const logger = new Logger();
	assert.equal(logger.level, Level.INFO);
	assert.equal(logger.showTimestamp, true);
});

test("severity filtering and native console arguments", (t) => {
	const debug = t.mock.method(console, "debug", () => {});
	const info = t.mock.method(console, "info", () => {});
	const warn = t.mock.method(console, "warn", () => {});
	const error = t.mock.method(console, "error", () => {});
	const logger = new Logger({ level: Level.WARN, showTimestamp: false, moduleName: "App", prefix: "test" });
	logger.debug("hidden");
	logger.info("hidden");
	logger.warn("visible");
	const failure = new Error("failure");
	logger.error(failure);
	assert.equal(debug.mock.callCount(), 0);
	assert.equal(info.mock.callCount(), 0);
	assert.deepEqual(warn.mock.calls[0].arguments, ["[WARN] [App] test visible"]);
	assert.deepEqual(error.mock.calls[0].arguments, ["%s", "[ERROR] [App] test", failure]);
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
