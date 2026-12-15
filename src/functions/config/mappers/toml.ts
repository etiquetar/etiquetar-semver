import { parse } from "smol-toml";
import type { VersionConfig } from "../../../types/config/index.js";
import { setConfig } from "../store.js";
import { loadVersionSection } from "./loadVersionSection.js";

/** Parse a TOML document into a validated config without changing global state. */
export function parseTomlConfig(source: string): VersionConfig {
    const content: unknown = parse(source);
    return loadVersionSection(content, "TOML");
}

/**
 * Parse a TOML document and load its `version` section as the active config.
 * A missing `version` table loads the built-in default.
 */
export function loadTomlConfig(source: string): VersionConfig {
    const config = parseTomlConfig(source);
    setConfig(config);
    return config;
}
