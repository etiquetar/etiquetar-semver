import {
    type FormatPart,
    type ParsedFormat,
    type VersionConfig,
    visibleParts,
} from "../types/config/index.js";
import { readConfig } from "./loadConfig.js";

/** Accessors for the config stored by `loadConfig()`. Treat results as read-only. */
export function getConfig(): VersionConfig {
    return readConfig();
}

export function getFormat(): ParsedFormat {
    return readConfig().format;
}

export function getFormats(): VersionConfig["formats"] {
    return readConfig().formats;
}

export function getHide(): VersionConfig["hide"] {
    return readConfig().hide;
}

/** Format parts that will actually be rendered, with `hide` already applied. */
export function getVisibleParts(): FormatPart[] {
    const config = readConfig();
    return visibleParts(config.format, config.hide);
}
