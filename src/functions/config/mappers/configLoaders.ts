import type { VersionConfig } from "../../../types/config/index.js";
import { setConfig } from "../store.js";
import { parseJsonConfig } from "./json.js";
import { parseTomlConfig } from "./toml.js";
import { parseYamlConfig } from "./yaml.js";

/** Pure parsers keyed by the file extension they accept. */
export const CONFIG_PARSERS: Record<string, (source: string) => VersionConfig> = {
    ".yaml": parseYamlConfig,
    ".yml": parseYamlConfig,
    ".json": parseJsonConfig,
    ".toml": parseTomlConfig,
};

/** Loading is parsing plus making the result the active config. */
export const CONFIG_LOADERS: Record<string, (source: string) => VersionConfig> = Object.fromEntries(
    Object.entries(CONFIG_PARSERS).map(([extension, parse]) => [
        extension,
        (source: string) => {
            const config = parse(source);
            setConfig(config);
            return config;
        },
    ]),
);
