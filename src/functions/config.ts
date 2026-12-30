import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { type VersionConfig, versionConfigSchema } from "../types/config/index.js";
import { isRecord } from "./utils.js";

/** Validate a raw config object and return the canonical config (no I/O). */
export function writeConfig(input: unknown = {}): VersionConfig {
    return versionConfigSchema.parse(input);
}

/** Parse a YAML document's `version` section without touching the filesystem. */
export function parseYamlDocument(source: string): VersionConfig {
    return writeConfigFromDocument(parseYaml(source));
}

function writeConfigFromDocument(document: unknown): VersionConfig {
    if (!isRecord(document)) {
        throw new Error("YAML config must be an object with an optional 'version' key");
    }
    return writeConfig(document.version);
}

/**
 * Read a YAML config file by explicit path, or return the built-in default
 * when no path is given. There is no implicit file discovery or global state.
 */
export function readConfig(path?: string): VersionConfig {
    if (!path) {
        return writeConfig({});
    }
    return parseYamlDocument(readFileSync(path, "utf8"));
}
