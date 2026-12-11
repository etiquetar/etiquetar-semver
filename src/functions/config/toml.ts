import { parse } from "smol-toml";
import type { VersionConfig } from "../../types/config/index.js";
import { loadConfig } from "./loadConfig.js";

/**
 * Parse a TOML document and load its `version` section as the active config.
 * A missing `version` table loads the built-in default.
 */
export function loadTomlConfig(source: string): VersionConfig {
    const content: unknown = parse(source);
    if (content === null || typeof content !== "object" || Array.isArray(content)) {
        throw new Error("TOML config must be an object with an optional 'version' key");
    }
    return loadConfig((content as Record<string, unknown>).version);
}
