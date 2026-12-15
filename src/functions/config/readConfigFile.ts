import { readFileSync } from "node:fs";
import { extname } from "node:path";
import type { VersionConfig } from "../../types/config/index.js";
import { CONFIG_PARSERS } from "./mappers/configLoaders.js";

/** Parse a config file by extension without changing the global config. */
export function readConfigFile(path: string): VersionConfig {
    const extension = extname(path).toLowerCase();
    if (!extension) {
        throw new Error(`config file has no extension: '${path}'`);
    }

    const parse = CONFIG_PARSERS[extension];
    if (!parse) {
        throw new Error(`unsupported config file extension '${extension}'`);
    }
    return parse(readFileSync(path, "utf8"));
}
