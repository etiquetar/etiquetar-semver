import type { BaseTag, VersionConfig } from "../../types/config/index.js";
import { resolveConfig } from "./resolveConfig.js";

/** Base tags declared by `version.format`, in template order. */
export function formatTags(config?: VersionConfig): BaseTag[] {
    return resolveConfig(config).format.parts.map((part) => part.tag);
}
