import type { BaseTag } from "../../types/config/index.js";
import { readConfig } from "./readConfig.js";

/** Base tags declared by `version.format`, in template order. */
export function formatTags(): BaseTag[] {
    return readConfig().format.parts.map((part) => part.tag);
}
