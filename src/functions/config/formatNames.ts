import type { VersionConfig } from "../../types/config/index.js";
import { resolveConfig } from "./resolveConfig.js";

/** Sorted keys of the configured named formats. */
export function formatNames(config?: VersionConfig): string[] {
    return Object.keys(resolveConfig(config).formats ?? {}).sort();
}
