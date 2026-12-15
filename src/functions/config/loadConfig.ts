import type { VersionConfig } from "../../types/config/index.js";
import { parseConfig } from "./parseConfig.js";
import { setConfig } from "./store.js";

/**
 * Validate the received object (no `version` key: its content is the config),
 * apply the schema defaults, split `format` into parts and make it active.
 * The same value is returned so callers may pass it around explicitly.
 * Calling this is optional: reads fall back to the built-in default.
 */
export function loadConfig(input: unknown = {}): VersionConfig {
    const config = parseConfig(input);
    setConfig(config);
    return config;
}
