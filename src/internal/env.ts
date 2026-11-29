/**
 * Internal functions to interact with the System's environmental variables such
 * as `DEBUG`
 *
 * @module
 */

import { env } from "node:process";

/** The disabled values when reading `DEBUG` env var */
const disabledValues: readonly string[] = ["false", "off", "0"];

/**
 * Checks if the environmental variable `DEBUG` exists and if it is enabled
 *
 * - `false` | `off` | `0` are defined as disabled values
 *
 * @returns {boolean} True if `DEBUG` env var exists and it is enabled, false
 *   otherwise
 */
export function isDebugEnvEnabled(): boolean {
	const debugVar = env.DEBUG?.trim().toLowerCase();

	if (!debugVar) return false;

	return !disabledValues.includes(debugVar);
}
