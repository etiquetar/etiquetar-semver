import type { VersionConfig } from "../../types/config/index.js";
import { readConfig } from "./readConfig.js";

/** Use an explicit config when given, otherwise the active/global one. */
export function resolveConfig(config: VersionConfig | undefined): VersionConfig {
    return config ?? readConfig();
}
