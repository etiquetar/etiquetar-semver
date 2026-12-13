import type { BaseTag, FormatPart, Hide, ParsedFormat } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";

/** Parts to render: `hide` only removes components that are actually zero. */
export function readableParts(
    format: ParsedFormat,
    hide: Hide | undefined,
    version: Version,
): FormatPart[] {
    let hidden: readonly BaseTag[] = [];
    if (hide === "patch" && version.patch === 0) {
        hidden = ["patch"];
    } else if (hide === "minor" && version.minor === 0 && version.patch === 0) {
        hidden = ["minor", "patch"];
    }
    return format.parts.filter((part) => !hidden.includes(part.tag));
}
