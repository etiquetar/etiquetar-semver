import { readFileSync } from "node:fs";
import type { VersionConfig } from "../../types/config/index.js";
import { loadJsonConfig } from "./json.js";
import { loadTomlConfig } from "./toml.js";
import { loadYamlConfig } from "./yaml.js";

/** Load a config file by extension: `.yaml`/`.yml`, `.json` or `.toml`. */
export function loadConfigFile(path: string): VersionConfig {
    const dot = path.lastIndexOf(".");
    if (dot === -1) {
        throw new Error(`config file has no extension: '${path}'`);
    }

    const extension = path.slice(dot).toLowerCase();
    if (
        extension !== ".yaml" &&
        extension !== ".yml" &&
        extension !== ".json" &&
        extension !== ".toml"
    ) {
        throw new Error(`unsupported config file extension '${extension}'`);
    }

    const source = readFileSync(path, "utf8");
    if (extension === ".yaml" || extension === ".yml") {
        return loadYamlConfig(source);
    }
    if (extension === ".json") {
        return loadJsonConfig(source);
    }
    return loadTomlConfig(source);
}
