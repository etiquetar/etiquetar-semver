import {
    type FormatPart,
    type Hide,
    type ParsedFormat,
    type VersionConfig,
    visibleParts,
} from "../../types/config/index.js";
import type { Version } from "../../types/version.js";
import { readableParts } from "../version/format/readableParts.js";
import { resolveConfig } from "./resolveConfig.js";
import { setConfig } from "./store.js";

/** Return the explicit config when supplied, otherwise the active/global one. */
export function getConfig(config?: VersionConfig): VersionConfig {
    return resolveConfig(config);
}

/** The base `format` split into separator+tag parts. */
export function getFormat(config?: VersionConfig): ParsedFormat {
    return resolveConfig(config).format;
}

/** Named formats, when the configuration defines them. */
export function getFormats(config?: VersionConfig): VersionConfig["formats"] {
    return resolveConfig(config).formats;
}

/** Which components the configuration hides, if any. */
export function getHide(config?: VersionConfig): VersionConfig["hide"] {
    return resolveConfig(config).hide;
}

/** Override `hide` globally; prefer passing an explicit config per call. */
export function setHide(hide: Hide): void {
    setConfig({ ...getConfig(), hide });
}

/** Parts left by the configured `hide`, for reading templates or for a given version. */
export function getVisibleParts(config?: VersionConfig, version?: Version): FormatPart[] {
    const resolved = resolveConfig(config);
    if (version) {
        return readableParts(resolved.format, resolved.hide, version);
    }
    return visibleParts(resolved.format, resolved.hide);
}
