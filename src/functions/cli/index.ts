/**
 * @deprecated The CLI layer is kept for backwards compatibility only.
 * Consumers should import the `functions` API (`nextVersion`, `parseConfig`,
 * `readVersion`, `formatVersion`) instead of `runCli` or argument parsing.
 */
export * from "./args/index.js";
export * from "./runCli.js";
