import { BASE_TAGS, type BaseTag, type Hide } from "./tags.js";

/**
 * A base format split into connected separator+tag parts.
 *
 * Each part owns the literal text directly before its tag. That text and the
 * tag form one unit: when `hide` removes a tag it also removes its separator,
 * so `{major}.{minor}.{patch}` with `hide: "patch"` renders `1.2`, not `1.2.`.
 */
export interface FormatPart {
    /** Literal text immediately before the tag (prefix for the first part). */
    separator: string;
    /** One of the base tags; each appears at most once. */
    tag: BaseTag;
}

export interface ParsedFormat {
    /** Tags present in the template, in template order. */
    parts: FormatPart[];
    /** Literal text after the last tag, kept on every rendering. */
    suffix: string;
}

/** Hidden tags: the selected one and every less significant one. */
export function hiddenTags(hide: Hide | undefined): readonly BaseTag[] {
    return hide ? BASE_TAGS.slice(BASE_TAGS.indexOf(hide)) : [];
}

/** Parts that survive `hide`, which drops its tag and every less significant one. */
export function visibleParts(format: ParsedFormat, hide: Hide | undefined): FormatPart[] {
    const hidden = hiddenTags(hide);
    return format.parts.filter((part) => !hidden.includes(part.tag));
}
