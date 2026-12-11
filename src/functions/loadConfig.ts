import { type VersionConfig, versionConfigSchema } from "../types/config/index.js";

let storedConfig: VersionConfig | undefined;

/**
 * Validate the received object (no `version` key: its content is the config),
 * apply defaults, split `format` into connected parts, and keep the result as
 * the active config. The same value is returned, so callers may also pass it
 * around explicitly instead of using the accessors.
 */
export function loadConfig(input: unknown = {}): VersionConfig {
    const config = versionConfigSchema.parse(input);
    storedConfig = config;
    return config;
}

/** Read the active config; use this from the other function modules. */
export function readConfig(): VersionConfig {
    if (!storedConfig) {
        throw new Error("No configuration loaded. Call loadConfig() first.");
    }
    return storedConfig;
}

/** Forget the active config (useful between tests or when reloading). */
export function resetConfig(): void {
    storedConfig = undefined;
}
