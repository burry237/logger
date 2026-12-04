import { defineConfig } from "tsdown";

export default defineConfig({
	entry: "./src/index.ts",
	format: ["esm", "cjs"],
	exports: true, 
	outputOptions: {
		comments: {
			jsdoc: false
		}
	},

	dts: {
		compilerOptions: {
			removeComments: false,
		}
	},
});
