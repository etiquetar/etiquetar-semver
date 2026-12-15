import type { VersionConfig } from "../../../types/config/index.js";
import { setConfig } from "../store.js";
import { parseTomlConfig } from "./parse.js";

/**
 * Parse a TOML document and load its `version` section as the active config.
 * A missing `version` table loads the built-in default.
 */
export function loadTomlConfig(source: string): VersionConfig {
    const config = parseTomlConfig(source);
    setConfig(config);
    return config;
}
