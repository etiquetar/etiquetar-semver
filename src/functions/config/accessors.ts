import {
    type FormatPart,
    type Hide,
    type ParsedFormat,
    type VersionConfig,
    visibleParts,
} from "../../types/config/index.js";
import { readConfig } from "./readConfig.js";
import { setConfig } from "./store.js";

/** The active configuration. Treat the result as read-only. */
export function getConfig(): VersionConfig {
    return readConfig();
}

/** The base `format` split into separator+tag parts. */
export function getFormat(): ParsedFormat {
    return readConfig().format;
}

/** Named formats, when the configuration defines them. */
export function getFormats(): VersionConfig["formats"] {
    return readConfig().formats;
}

/** Which components the configuration hides, if any. */
export function getHide(): VersionConfig["hide"] {
    return readConfig().hide;
}

/** Override `hide` on a copy of the active configuration. */
export function setHide(hide: Hide): void {
    setConfig({ ...getConfig(), hide });
}

/** Base format parts that will actually be rendered, with `hide` applied. */
export function getVisibleParts(): FormatPart[] {
    const config = readConfig();
    return visibleParts(config.format, config.hide);
}
