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
# jsr
npx jsr add @burry/logger

# npm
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

## ⚠️ Debug mode

Set `useDebugEnv: true` to let the `DEBUG` environment variable enable debugging.

Values such as `false`, `0`, and `off` are treated as disabled, regardless of capitalization.

## Development

Use Node.js 22.13+ for tests:

```sh
npm test
npm run typecheck
npm run build
```

## License

Licensed under the MIT License.
