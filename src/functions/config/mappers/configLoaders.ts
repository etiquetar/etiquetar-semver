import type { VersionConfig } from "../../../types/config/index.js";
import { loadJsonConfig } from "./json.js";
import { loadTomlConfig } from "./toml.js";
import { loadYamlConfig } from "./yaml.js";

/** Config loaders keyed by the file extension they accept. */
export const CONFIG_LOADERS: Record<string, (source: string) => VersionConfig> = {
    ".yaml": loadYamlConfig,
    ".yml": loadYamlConfig,
    ".json": loadJsonConfig,
    ".toml": loadTomlConfig,
};
