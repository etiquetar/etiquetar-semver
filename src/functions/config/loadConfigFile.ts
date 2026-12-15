import type { VersionConfig } from "../../types/config/index.js";
import { readConfigFile } from "./readConfigFile.js";
import { setConfig } from "./store.js";

/** Load a config file by extension and make it the active config. */
export function loadConfigFile(path: string): VersionConfig {
    const config = readConfigFile(path);
    setConfig(config);
    return config;
}
