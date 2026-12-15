import type { VersionConfig } from "../../types/config/index.js";
import type { Version } from "../../types/version.js";
import { formatNames } from "../config/index.js";
import { formatNamedVersion, renderVersion } from "./format/formatNamedVersion.js";
import { formatVersion } from "./format/formatVersion.js";
import { type NextVersionOptions, nextVersion, type VersionChange } from "./nextVersion.js";
import { readVersion } from "./read/readVersion.js";
import { type ReadVersionResult, tryReadVersion } from "./read/tryReadVersion.js";
import { retagVersion } from "./retagVersion.js";

/** Bound, pure helpers for hosts that do not want global configuration. */
export interface VersionApi {
    formatNamedVersion: (version: Version, name: string) => string;
    formatNames: () => string[];
    formatVersion: (version: Version) => string;
    nextVersion: (
        current: string,
        change: VersionChange,
        options?: Omit<NextVersionOptions, "config">,
    ) => string;
    readVersion: (input: string) => Version;
    renderVersion: (version: Version) => string;
    retagVersion: (version: string | Version, format: string) => Version;
    tryReadVersion: (input: string) => ReadVersionResult;
}

/** Create a set of version helpers permanently bound to one config object. */
export function createVersion(config: VersionConfig): VersionApi {
    return {
        formatNamedVersion: (version, name) => formatNamedVersion(version, name, config),
        formatNames: () => formatNames(config),
        formatVersion: (version) => formatVersion(version, config),
        nextVersion: (current, change, options = {}) =>
            nextVersion(current, change, { ...options, config }),
        readVersion: (input) => readVersion(input, config),
        renderVersion: (version) => renderVersion(version, config),
        retagVersion: (version, format) => retagVersion(version, format, config),
        tryReadVersion: (input) => tryReadVersion(input, config),
    };
}
