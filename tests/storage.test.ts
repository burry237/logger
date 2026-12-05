import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Logger, Level, type LogEntry } from "../src/index.ts";

const sink = { write(_entry: LogEntry): void {} };

test("history is opt-in, bounded, filtered and independent per logger", () => {
	const logger = new Logger({ sink, history: 2 });
	const other = new Logger({ sink, history: true });
	logger.debug("ignored");
	logger.info("first");
	logger.warn("second");
	logger.error("third");
	expect(logger.getHistory().map((entry) => entry.args[0])).toEqual(["second", "third"]);
	expect(logger.getHistory(Level.ERROR).map((entry) => entry.args[0])).toEqual(["third"]);
	expect(other.getHistory()).toEqual([]);
	const copy = logger.getHistory();
	copy.pop();
	expect(logger.getHistory()).toHaveLength(2);
	logger.clearHistory();
	expect(logger.getHistory()).toEqual([]);
	logger.info("new");
	expect(logger.getHistory()).toHaveLength(1);

	const disabled = new Logger({ sink });
	disabled.info("not retained");
	expect(disabled.getHistory()).toEqual([]);
	expect(() => new Logger({ sink, history: -1 })).toThrow(RangeError);
	expect(() => new Logger({ sink, history: 1.5 })).toThrow(RangeError);
});

test("file output appends plain text, respects filtering and preserves console/custom output", () => {
	const directory = mkdtempSync(join(tmpdir(), "burry-logger-"));
	try {
		const file = join(directory, "nested", "app.log");
		const entries: LogEntry[] = [];
		const logger = new Logger({
			file,
			history: true,
			sink: { write(entry: LogEntry): void { entries.push(entry); } },
			colors: true,
			showTimestamp: false,
			moduleName: "API",
		});
		logger.debug("ignored");
		logger.info("Listening on %d", 3000);
		logger.warn("colored \x1b[31mred\x1b[39m");
		new Logger({ file, sink, showTimestamp: false }).error("restart");
		expect(readFileSync(file, "utf8")).toBe(
			"[INFO] [API] Listening on 3000\n[WARN] [API] colored red\n[ERROR] restart\n",
		);
		expect(entries).toHaveLength(2);
		expect(logger.getHistory()).toHaveLength(2);
		logger.clearHistory();
		expect(readFileSync(file, "utf8")).toContain("restart");
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
});

test("file output handles Error objects and circular data", () => {
	const directory = mkdtempSync(join(tmpdir(), "burry-logger-"));
	try {
		const file = join(directory, "app.log");
		const logger = new Logger({ file, sink, showTimestamp: false });
		const circular: Record<string, unknown> = {};
		circular.self = circular;
		logger.error(new Error("failure"), circular);
		const output = readFileSync(file, "utf8");
		expect(output).toContain("Error: failure");
		expect(output).toContain("Circular");
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
});

test("file output accepts file URL objects and strings, including escaped paths", () => {
	const directory = mkdtempSync(join(tmpdir(), "burry-logger-"));
	try {
		const path = join(directory, "nested folder", "my # log.txt");
		const url = pathToFileURL(path);
		new Logger({ file: url, sink, showTimestamp: false }).info("first");
		new Logger({ file: url.href, sink, showTimestamp: false }).info("second");
		expect(readFileSync(path, "utf8")).toBe("[INFO] first\n[INFO] second\n");
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
});

test("file output rejects non-file URLs", () => {
	expect(() => new Logger({ file: new URL("https://example.com/app.log"), sink })).toThrow(TypeError);
	expect(() => new Logger({ file: "https://example.com/app.log", sink })).toThrow(TypeError);
});

test("ambiguous file URL queries, fragments and other schemes are rejected", () => {
	for (const file of [
		"mailto:log@example.com",
		"data:text/plain,logs",
		new URL("file:///app.log?version=1"),
		"file:///app.log#section",
	]) {
		expect(() => new Logger({ file, sink })).toThrow(TypeError);
	}
});

test("history copies the argument array and entry metadata", () => {
	const logger = new Logger({ sink, history: 1 });
	logger.info("original");
	const entry = logger.getHistory()[0]!;
	(entry.args as unknown[])[0] = "changed";
	expect(logger.getHistory()[0]?.args[0]).toBe("original");
});
