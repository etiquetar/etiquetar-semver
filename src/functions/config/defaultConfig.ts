import { type VersionConfig, versionConfigSchema } from "../../types/config/index.js";

/** The built-in configuration produced by the schema's own fallbacks. */
export function defaultConfig(): VersionConfig {
    return versionConfigSchema.parse({});
}
