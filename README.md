# @burry/logger

[![npm version](https://img.shields.io/npm/v/@burry/logger?logo=npm)](https://www.npmjs.com/package/@burry/logger)
[![JSR](https://jsr.io/badges/@burry/logger)](https://jsr.io/@burry/logger)
[![JSR Score](https://jsr.io/badges/@burry/logger/score)](https://jsr.io/@burry/logger)
[![GitHub stars](https://img.shields.io/github/stars/burry237/logger?logo=github)](https://github.com/burry237/logger)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/burry237/logger)

A simple and lightweight logger for JavaScript and TypeScript.

## Introduction

`@burry/logger` is an easy-to-use logger that helps you keep your application logs clean, readable, and organized.

It gives you control over what gets logged and how it looks, without requiring a complicated setup.

## 📦 Installation

The package is ESM-only. Choose your preferred registry:

```sh
# JSR (Bun)
bunx jsr add @burry/logger

# npm registry (Bun)
bun add @burry/logger

# npm users
npm i @burry/logger
```

## 🚀 Usage

Getting started is as simple as creating a `Logger` instance:

```ts
import { Level, Logger } from "@burry/logger";

const logger = new Logger({
	level: Level.DEBUG,
	showTimestamp: true,
	moduleName: "App",
});

logger.debug("Debugging...");
logger.info("Application started!");
logger.warn("Something might be wrong.");
logger.error("Something went wrong!");
```

## ⭐ Features

- ⚙️ Four log levels: `DEBUG`, `INFO`, `WARN`, and `ERROR`.
- 🧑‍🔧 Customizable timestamps with locale and time zone support.
- 👌 Custom prefixes and module names.
- 🎨 ANSI colors via picocolors, with automatic detection and manual control.
- 🔌 Pluggable output through the typed LogSink interface.
- 💾 Optional bounded in-memory history and append-only file output.
- ⚠️ Support for the `DEBUG` environment variable.
- 👮 Fully typed with TypeScript.

## ⚙️ Log levels

There are four available log levels, ordered from lowest to highest severity.

| Level   | Logs                     |
| ------- | ------------------------ |
| `DEBUG` | Debug, info, warn, error |
| `INFO`  | Info, warn, error        |
| `WARN`  | Warn, error              |
| `ERROR` | Error                    |

By default, the logger uses `Level.INFO`.

## 🕒 Timestamps

You can choose whether to display timestamps and customize their format.

The available formats are:

- `iso` — ISO 8601 date and time.
- `time` — Time only.
- `datetime` — Date and time.
- `unix` — Unix timestamp in milliseconds.

You can also specify a locale, a time zone, and a 12-hour or 24-hour clock format.

### Timestamp configuration

```ts
import { Logger } from "@burry/logger";

const logger = new Logger({
  showTimestamp: {
    format: "datetime",
    locale: "es-EC",
    timeZone: "America/Guayaquil",
    timeFormat: "24-hour",
  },
  moduleUrl: import.meta.url,
  prefix: "API",
});

logger.info("Server started");
```

Timestamps are enabled by default. ISO uses the configured time zone
(or the system zone); use `timeZone: "UTC"` for UTC. Unix output is
always milliseconds since the epoch.

## 🎨 Colors

`colors: "auto"` (default) follows picocolors' terminal detection.
Use `colors: true` to force ANSI colors or `colors: false` for plain text.
The default console sink colors severity labels: gray for debug, cyan for
info, yellow for warnings and red for errors.

## 🔌 Custom output

Implement the small `LogSink` interface to receive structured log entries.
The logger handles severity filtering before passing entries to the sink.
Custom sinks are synchronous and control their own formatting and colors.

```ts
import { Logger, Level, type LogEntry, type LogSink } from "@burry/logger";

const entries: LogEntry[] = [];
const sink: LogSink = {
  write(entry: LogEntry): void {
    entries.push(entry);
  },
};

const logger = new Logger({ sink, level: Level.DEBUG });
logger.info("Connected", { port: 3000 });
console.log(entries);
```

## 💾 Files and history

File output and in-memory history are both opt-in and can be used together
with the default console or a custom sink:

```ts
import { Logger, Level } from "@burry/logger";

const logger = new Logger({
  level: Level.DEBUG,
  moduleName: "API",
  history: 500,
  file: "./logs/app.log",
});

logger.info("Server started");
logger.error("Connection failed");

console.log(logger.getHistory());
console.log(logger.getHistory(Level.ERROR));
logger.clearHistory();
```

- `history: true` keeps the latest 1000 enabled entries. A positive safe integer
  changes the limit; `false` or `0` disables it. Old entries are evicted first.
- History is per instance, oldest first. Returned arrays and entry argument arrays
  are copied, but logged objects are retained by reference. Clearing history
  does not truncate the file.
- `file` appends UTF-8 plain text without terminal color escapes, creates parent
  directories as needed, and never truncates existing logs. It is resolved
  relative to the working directory when the logger is created. You can also
  use a `file:` URL object or URL string (remote URLs are not supported).
- File writes are synchronous and I/O errors propagate to the caller.
  No log rotation is performed; manage disk usage separately. Deno requires
  file write permission. Avoid logging credentials or other secrets.

To resolve a log file relative to the current module instead of the working
directory, use a file URL:

```ts
const logger = new Logger({
  file: new URL("./logs/app.log", import.meta.url),
});
```

## Public options

| Option | Type | Default |
| --- | --- | --- |
| level | Level | Level.INFO |
| showTimestamp | boolean or LoggerTimestamp | true |
| moduleName | string | inferred from moduleUrl, or empty |
| moduleUrl | string | unset |
| prefix | string | empty |
| useDebugEnv | boolean | false |
| colors | ColorMode | "auto" |
| sink | LogSink | built-in console sink |
| history | boolean or number | false |
| file | string or URL | unset |

The `Logger` also exposes `log(level, ...args)`, `isEnabled(level)`,
`showTimestamp` and `getTimestamp()`.

## ⚠️ Debug mode

Set `useDebugEnv: true` to let the `DEBUG` environment variable enable debugging.

Values such as `false`, `0`, and `off` are treated as disabled, regardless of capitalization.

## Development

The target runtimes are Node.js, Bun and Deno. Deno may require environment
permissions when using DEBUG or detecting terminal colors. Runtime compatibility
should only be marked on JSR after verification.

Use a recent Bun version with the built-in type checker for development:

```sh
bun install
bun check
bun test
bun run build
bun run jsr:check
```

The JSR dry run must pass without using `--allow-slow-types`.
When releasing, configure trusted publishing through GitHub Actions for
provenance, and add the package description and verified runtime compatibility
in the JSR package settings.

## License

Licensed under the MIT License.
