import { readFileSync } from "node:fs";
import type { VersionConfig } from "../../types/config/index.js";
import { CONFIG_LOADERS } from "./mappers/index.js";

/** Load a config file by extension: `.yaml`/`.yml`, `.json` or `.toml`. */
export function loadConfigFile(path: string): VersionConfig {
    const dot = path.lastIndexOf(".");
    if (dot === -1) {
        throw new Error(`config file has no extension: '${path}'`);
    }

    const extension = path.slice(dot).toLowerCase();
    const load = CONFIG_LOADERS[extension];
    if (!load) {
        throw new Error(`unsupported config file extension '${extension}'`);
    }
    return load(readFileSync(path, "utf8"));
}
