import { type VersionConfig, versionConfigSchema } from "../../types/config/index.js";

/** Validate a raw config object without changing the active configuration. */
export function parseConfig(input: unknown = {}): VersionConfig {
    return versionConfigSchema.parse(input);
}
