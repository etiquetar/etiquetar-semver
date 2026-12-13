import type { VersionConfig } from "../../../types/config/index.js";
import { isRecord } from "../../utils/index.js";
import { loadConfig } from "../loadConfig.js";

/** Load the `version` section of a parsed document as the active config. */
export function loadVersionSection(content: unknown, label: string): VersionConfig {
    if (!isRecord(content)) {
        throw new Error(`${label} config must be an object with an optional 'version' key`);
    }
    return loadConfig(content.version);
}
