import type { VersionConfig } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { resolveConfig } from "../../config/resolveConfig.js";
import { renderParts } from "../../utils/index.js";
import { readableParts } from "./readableParts.js";

/** Render a version with the given (or active) base format and `hide`. */
export function formatVersion(version: Version, config?: VersionConfig): string {
    const resolved = resolveConfig(config);
    const parts = readableParts(resolved.format, resolved.hide, version);
    return renderParts(parts, resolved.format.suffix, (tag) => String(version[tag]));
}
