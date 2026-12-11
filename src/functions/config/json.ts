import type { VersionConfig } from "../../types/config/index.js";
import { loadConfig } from "./loadConfig.js";

/**
 * Parse a JSON document and load its `version` section as the active config.
 * A missing `version` key loads the built-in default.
 */
export function loadJsonConfig(source: string): VersionConfig {
    const content: unknown = JSON.parse(source);
    if (content === null || typeof content !== "object" || Array.isArray(content)) {
        throw new Error("JSON config must be an object with an optional 'version' key");
    }
    return loadConfig((content as Record<string, unknown>).version);
}
