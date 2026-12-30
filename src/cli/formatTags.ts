import { parseFormat } from "@function/template.js";
import type { BaseTag, VersionConfig } from "../types/config/index.js";

/** Base tags declared by `version.format`, in template order. */
export function formatTags(config: VersionConfig): BaseTag[] {
    return parseFormat(config.format).parts.map((part) => part.tag);
}
