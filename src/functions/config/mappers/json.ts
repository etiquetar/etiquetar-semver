import type { VersionConfig } from "../../../types/config/index.js";
import { loadVersionSection } from "./loadVersionSection.js";

/**
 * Parse a JSON document and load its `version` section as the active config.
 * A missing `version` key loads the built-in default.
 */
export function loadJsonConfig(source: string): VersionConfig {
    const content: unknown = JSON.parse(source);
    return loadVersionSection(content, "JSON");
}
