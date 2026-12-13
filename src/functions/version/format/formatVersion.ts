import { visibleParts } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { readConfig } from "../../config/index.js";
import { renderParts } from "../../utils/index.js";

/** Render a version with the active base format and `hide`. */
export function formatVersion(version: Version): string {
    const config = readConfig();
    return renderParts(visibleParts(config.format, config.hide), config.format.suffix, (tag) =>
        String(version[tag]),
    );
}
