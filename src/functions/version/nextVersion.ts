import type { BaseTag, Hide, VersionConfig } from "../../types/config/index.js";
import { resolveConfig } from "../config/resolveConfig.js";
import { bumpVersion } from "./bump/bumpVersion.js";
import { formatNamedVersion } from "./format/formatNamedVersion.js";
import { formatVersion } from "./format/formatVersion.js";
import { readVersion } from "./read/readVersion.js";
import { retagVersion } from "./retagVersion.js";

/** The supported version changes: a component bump or a named format. */
export type VersionChange = { bump: BaseTag } | { format: string };

/** Per-call overrides; the package config is never mutated. */
export interface NextVersionOptions {
    config?: VersionConfig;
    /** `null` removes a `hide` from the config for this call. */
    hide?: Hide | null;
}

/** Compute the next version string without touching global state. */
export function nextVersion(
    current: string,
    change: VersionChange,
    options: NextVersionOptions = {},
): string {
    const base = resolveConfig(options.config);
    const config = { ...base };
    if (options.hide === null) {
        delete config.hide;
    } else if (options.hide) {
        config.hide = options.hide;
    }

    if ("bump" in change) {
        return formatVersion(bumpVersion(readVersion(current, config), change.bump), config);
    }

    const version = retagVersion(current, change.format, config);
    return formatNamedVersion(version, change.format, config);
}
