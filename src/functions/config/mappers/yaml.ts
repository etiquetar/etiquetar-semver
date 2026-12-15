import type { VersionConfig } from "../../../types/config/index.js";
import { setConfig } from "../store.js";
import { parseYamlConfig } from "./parse.js";

/**
 * Parse a YAML document and load its `version` section as the active config.
 * A missing `version` key loads the built-in default.
 */
export function loadYamlConfig(source: string): VersionConfig {
    const config = parseYamlConfig(source);
    setConfig(config);
    return config;
}
