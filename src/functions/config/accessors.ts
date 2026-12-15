import {
    type FormatPart,
    type Hide,
    type ParsedFormat,
    type VersionConfig,
    visibleParts,
} from "../../types/config/index.js";
import { resolveConfig } from "./resolveConfig.js";
import { setConfig } from "./store.js";

/** The active configuration, or the one supplied by the caller. */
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

/** Override `hide` on a copy of the active configuration. */
export function setHide(hide: Hide): void {
    setConfig({ ...getConfig(), hide });
}

/** Base format parts that will actually be rendered, with `hide` applied. */
export function getVisibleParts(config?: VersionConfig): FormatPart[] {
    const resolved = resolveConfig(config);
    return visibleParts(resolved.format, resolved.hide);
}
