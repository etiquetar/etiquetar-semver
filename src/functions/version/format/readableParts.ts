import type { FormatPart, Hide, ParsedFormat } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { hiddenTags } from "../../config/hiddenTags.js";

/** Parts to render: `hide` only removes components that are all zero. */
export function readableParts(
    format: ParsedFormat,
    hide: Hide | undefined,
    version: Version,
): FormatPart[] {
    const hidden = hiddenTags(hide);
    const allZero = hidden.every((tag) => version[tag] === 0);
    return format.parts.filter((part) => !allZero || !hidden.includes(part.tag));
}
