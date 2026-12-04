import pc from "picocolors";
import { Level } from "../../types/enums.ts";
import type { ColorMode } from "../../types/logger.ts";

type Colorize = (text: string) => string;

export type LevelColorizer = (level: Level, text: string) => string;

/** Creates a severity-based text colorizer using picocolors. */
export function createLevelColorizer(mode: ColorMode = "auto"): LevelColorizer {
	const colors = pc.createColors(mode === "auto" ? pc.isColorSupported : mode);
	const palette: Record<Level, Colorize> = {
		[Level.DEBUG]: colors.gray,
		[Level.INFO]: colors.cyan,
		[Level.WARN]: colors.yellow,
		[Level.ERROR]: colors.red,
	};
	return (level: Level, text: string): string => palette[level](text);
}
