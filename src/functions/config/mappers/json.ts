import type { VersionConfig } from "../../../types/config/index.js";
import { setConfig } from "../store.js";
import { parseJsonConfig } from "./parse.js";

/**
 * Parse a JSON document and load its `version` section as the active config.
 * A missing `version` key loads the built-in default.
 */
export function loadJsonConfig(source: string): VersionConfig {
    const config = parseJsonConfig(source);
    setConfig(config);
    return config;
}
