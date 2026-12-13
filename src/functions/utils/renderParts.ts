import type { FormatPart } from "../../types/config/index.js";

/** Render separator+value pairs in part order, keeping the trailing suffix. */
export function renderParts(
    parts: FormatPart[],
    suffix: string,
    value: (tag: FormatPart["tag"]) => string,
): string {
    const body = parts.reduce((text, part) => `${text}${part.separator}${value(part.tag)}`, "");
    return `${body}${suffix}`;
}
