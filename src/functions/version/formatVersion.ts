import { visibleParts } from "../../types/config/index.js";
import type { Version } from "../../types/version.js";
import { readConfig } from "../config/index.js";

/** Render a version with the active base format and `hide`. */
export function formatVersion(version: Version): string {
    const config = readConfig();
    const body = visibleParts(config.format, config.hide).reduce(
        (text, part) => `${text}${part.separator}${version[part.tag]}`,
        "",
    );
    return `${body}${config.format.suffix}`;
}
