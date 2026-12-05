# Logger

**Small logger. Clear output. Full control.**

Published as [`@burry/logger`](https://jsr.io/@burry/logger) on JSR and
[`@velisx/logger`](https://www.npmjs.com/package/@velisx/logger) on npm.

A lightweight, typed logger for JavaScript and TypeScript, built for server-side
applications, scripts and tools.

[![JSR](https://jsr.io/badges/@burry/logger)](https://jsr.io/@burry/logger)
[![JSR Score](https://jsr.io/badges/@burry/logger/score)](https://jsr.io/@burry/logger)
[![npm](https://img.shields.io/npm/v/%40velisx%2Flogger?style=flat-square&logo=npm&label=npm&color=CB3837)](https://www.npmjs.com/package/@velisx/logger)
[![TypeScript](https://img.shields.io/badge/TypeScript-typed-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/github/license/burry237/logger?style=flat-square&color=8B5CF6)](./LICENSE)

[Install](#installation) · [Quick start](#quick-start) · [Configuration](#configuration) · [API](#api) · [Development](#development)

> This README documents the upcoming **1.1.0** API. Registry availability may
> differ from the development branch.

## Installation

### JSR

Choose your package manager:

| Package manager | Command |
| --- | --- |
| Bun | `bunx jsr add @burry/logger` |
| npm | `npx jsr add @burry/logger` |
| Deno | `deno add jsr:@burry/logger` |
| pnpm 10.9+ | `pnpm add jsr:@burry/logger` |
| Yarn 4.9+ | `yarn add jsr:@burry/logger` |

For older pnpm or Yarn versions, use `pnpm dlx jsr add @burry/logger` or
`yarn dlx jsr add @burry/logger`. See the [JSR installation guide](https://jsr.io/docs/using-packages).

### npm registry

When the desired version is available on npm:

| Package manager | Command |
| --- | --- |
| Bun | `bun add @velisx/logger` |
| npm | `npm install @velisx/logger` |
| pnpm | `pnpm add @velisx/logger` |
| Yarn | `yarn add @velisx/logger` |
| Deno | `deno add npm:@velisx/logger` |

JSR distributes ESM; the npm build targets ESM and CommonJS.

## Quick start

Import from the package name you installed:

```ts
// npm
import { Logger, Level } from "@velisx/logger";

// JSR (when installed under its original name)
// import { Logger, Level } from "@burry/logger";
```

The remaining examples use the npm package name; substitute `@burry/logger`
when using JSR.

```ts
import { Logger, Level } from "@velisx/logger";

const logger = new Logger({
  level: Level.DEBUG,
  moduleName: "API",
  showTimestamp: { format: "iso", timeZone: "UTC" },
});

logger.debug("Initializing...");
logger.info("Listening on port %d", 3000);
logger.warn("Cache unavailable");
logger.error(new Error("Connection failed"));
```

Example output (without terminal colors):

```text
[2026-12-04T12:00:00.000Z] [DEBUG] [API] Initializing...
[2026-12-04T12:00:00.000Z] [INFO] [API] Listening on port 3000
[2026-12-04T12:00:00.000Z] [WARN] [API] Cache unavailable
```

## Features

- **Typed by design** — public interfaces and enums for TypeScript.
- **Four severity levels** — filter logs before they reach any destination.
- **Custom timestamps** — ISO 8601, Unix milliseconds or localized dates and times.
- **Terminal colors** — automatic detection or explicit control.
- **Memory history** — bounded, per-logger storage.
- **File output** — append-only text logs, with filesystem paths and file URLs.
- **Custom sinks** — receive structured log entries.
- **One runtime dependency** — picocolors.

## Configuration

| Option | Type | Default |
| --- | --- | --- |
| `level` | `Level` | `Level.INFO` |
| `showTimestamp` | `boolean \| LoggerTimestamp` | `true` |
| `moduleName` | `string` | inferred from moduleUrl, or empty |
| `moduleUrl` | `string` | unset |
| `prefix` | `string` | empty |
| `useDebugEnv` | `boolean` | `false` |
| `colors` | `boolean \| "auto"` | `"auto"` |
| `sink` | `LogSink` | console |
| `history` | `boolean \| number` | `false` |
| `file` | `string \| URL` | unset |

### Log levels

| Level | Outputs |
| --- | --- |
| `Level.DEBUG` | debug, info, warn, error |
| `Level.INFO` | info, warn, error |
| `Level.WARN` | warn, error |
| `Level.ERROR` | error |

With `useDebugEnv: true`, a nonempty DEBUG environment variable enables debug
logging unless its trimmed, case-insensitive value is false, off or 0.

### Timestamps and colors

```ts
const logger = new Logger({
  moduleUrl: import.meta.url,
  prefix: "server",
  colors: "auto",
  showTimestamp: {
    format: "datetime",
    locale: "en-GB",
    timeZone: "UTC",
    timeFormat: "24-hour",
  },
});
```

| Timestamp format | Meaning |
| --- | --- |
| `iso` | ISO 8601, with the configured time zone offset |
| `unix` | Milliseconds since the Unix epoch |
| `time` | Localized time |
| `datetime` | Localized date and time |

Use `showTimestamp: false` to disable timestamps. Set `colors: true` to
force ANSI colors or `false` to disable them.

### Files and history

```ts
const logger = new Logger({
  level: Level.DEBUG,
  history: 500,
  file: new URL("./logs/app.log", import.meta.url),
});

logger.info("Server started");
logger.error("Connection failed");

const errors = logger.getHistory(Level.ERROR);
logger.clearHistory();
```

History is opt-in. `true` retains the latest 1000 enabled entries; a positive
safe integer specifies a different limit. Zero or false disables retention.
Entries are returned oldest first. Entry metadata and argument arrays are copied,
but nested argument objects remain references. Clearing history does not delete files.

File destinations accept relative and absolute paths, file URL objects and
file URL strings. Relative paths use the working directory at construction;
URLs can instead resolve relative to the module. Remote URLs, query strings
and fragments on file URLs are not supported. Parent directories are created
on write. Writes append UTF-8 text without ANSI color codes and are synchronous;
I/O errors propagate. There is no built-in log rotation. Avoid logging secrets.

### Custom sinks

```ts
import { Logger, type LogEntry, type LogSink } from "@velisx/logger";

const sink: LogSink = {
  write(entry: LogEntry): void {
    // Forward a structured record to your own destination.
    console.log(entry);
  },
};

const logger = new Logger({ sink });
logger.info("Connected", { port: 3000 });
```

A custom sink replaces console output, not optional memory history or file output.
Sinks are synchronous and control their own presentation.

## API

| Method or property | Description |
| --- | --- |
| `debug(...args)` | Diagnostic output |
| `info(...args)` | Informational output |
| `warn(...args)` | Warnings |
| `error(...args)` | Errors |
| `log(level, ...args)` | Log at a selected severity |
| `isEnabled(level)` | Check the severity threshold |
| `getTimestamp()` | Return the formatted current timestamp |
| `showTimestamp` | Whether timestamps are enabled |
| `getHistory(level?)` | Return retained entries, optionally by exact severity |
| `clearHistory()` | Clear memory history |

Public types: `LoggerOptions`, `LogEntry`, `LogSink`, `ColorMode`,
`LoggerTimestamp`, `TimestampFormat`, `TimestampLocale`,
`TimestampTimeFormat` and `TimestampTimeZone`.

## Development

Target runtimes: Bun, Node.js and Deno. Deno may require environment and
filesystem permissions. This is a server-side package, not a browser logger.

```sh
git clone https://github.com/burry237/logger.git
cd logger
git switch next
bun install
bun run typecheck
bun test
bun run build
bun run jsr:check
```

Build and test before releasing. The JSR dry run should pass without
`--allow-slow-types`. The npm prepack script builds the distribution before
packing; the build generates the package exports.

## License

[MIT](./LICENSE).
