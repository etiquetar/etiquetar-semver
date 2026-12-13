import { parse } from "yaml";
import type { VersionConfig } from "../../../types/config/index.js";
import { loadVersionSection } from "./loadVersionSection.js";

/**
 * Parse a YAML document and load its `version` section as the active config.
 * A missing `version` key loads the built-in default.
 */
export function loadYamlConfig(source: string): VersionConfig {
    const content: unknown = parse(source);
    return loadVersionSection(content, "YAML");
}
