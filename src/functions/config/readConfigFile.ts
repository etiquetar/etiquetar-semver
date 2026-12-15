import { readFileSync } from "node:fs";
import type { VersionConfig } from "../../types/config/index.js";
import { CONFIG_PARSERS } from "./mappers/index.js";

/** Parse a config file by extension without changing the global config. */
export function readConfigFile(path: string): VersionConfig {
    const dot = path.lastIndexOf(".");
    if (dot === -1) {
        throw new Error(`config file has no extension: '${path}'`);
    }

    const extension = path.slice(dot).toLowerCase();
    const parse = CONFIG_PARSERS[extension];
    if (!parse) {
        throw new Error(`unsupported config file extension '${extension}'`);
    }
    return parse(readFileSync(path, "utf8"));
}
