import type { VersionConfig } from "../../../types/config/index.js";
import { isRecord } from "../../utils/index.js";
import { parseConfig } from "../parseConfig.js";

/** Validate the `version` section of a parsed document. */
export function loadVersionSection(content: unknown, label: string): VersionConfig {
    if (!isRecord(content)) {
        throw new Error(`${label} config must be an object with an optional 'version' key`);
    }
    return parseConfig(content.version);
}
