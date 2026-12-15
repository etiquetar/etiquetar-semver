/** A literal separator followed by one placeholder. */
export interface RenderPart<T extends string> {
    separator: string;
    tag: T;
}

/** Render separator+value pairs in part order, keeping the trailing suffix. */
export function renderParts<T extends string>(
    parts: readonly RenderPart<T>[],
    suffix: string,
    value: (tag: T) => string,
): string {
    const body = parts.reduce((text, part) => `${text}${part.separator}${value(part.tag)}`, "");
    return `${body}${suffix}`;
}
