import type { Version } from "../../../types/version.js";
import { readConfig } from "../../config/index.js";
import { renderParts } from "../../utils/index.js";
import { readableParts } from "./readableParts.js";

/** Render a version with the active base format and `hide`. */
export function formatVersion(version: Version): string {
    const config = readConfig();
    const parts = readableParts(config.format, config.hide, version);
    return renderParts(parts, config.format.suffix, (tag) => String(version[tag]));
}
