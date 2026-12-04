/** Preserves native console substitution and object inspection. */
export function formatConsoleArguments(header: string, args: readonly unknown[]): unknown[] {
	if (typeof args[0] === "string") {
		if (args.length === 1) return [`${header} ${args[0]}`];
		return [`${header.replace(/%/g, "%%")} ${args[0]}`, ...args.slice(1)];
	}
	return args.length === 0 ? [header] : ["%s", header, ...args];
}
