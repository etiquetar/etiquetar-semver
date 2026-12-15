import { hiddenTags } from "@function/config/hiddenTags.js";
import { analyzeTemplate } from "@function/utils/template/index.js";
import { templateParts } from "@function/utils/template/templateParts.js";
import { BASE_TAGS, type BaseTag, type Hide } from "./tags.js";

/**
 * `format` arrives as a string but is stored as connected parts.
 *
 * Each part owns the literal text directly before its tag. That text and the
 * tag form one unit: when `hide` removes a tag it also removes its separator,
 * so `{major}.{minor}.{patch}` with `hide: "patch"` renders `1.2`, not `1.2.`.
 */
export interface FormatPart {
    /** Literal text immediately before the tag (prefix for the first part). */
    separator: string;
    /** One of the base tags; each appears exactly once. */
    tag: BaseTag;
}

export interface ParsedFormat {
    /** Tags present in the template, in template order. */
    parts: FormatPart[];
    /** Literal text after the last tag, kept on every rendering. */
    suffix: string;
}

/** Split a validated template into separator+tag parts. */
export function splitFormat(template: string): ParsedFormat {
    const analysis = analyzeTemplate(template);
    if (!analysis.ok) {
        throw new Error(`cannot split an invalid format: ${analysis.message}`);
    }

    return {
        parts: templateParts(analysis).map((part) => {
            const tag = BASE_TAGS.find((base) => base === part.tag);
            if (!tag) {
                throw new Error(`invalid base tag '{${part.tag}}' in format`);
            }
            return { tag, separator: part.separator };
        }),
        suffix: analysis.suffix,
    };
}

/** Parts that survive `hide`, which drops its tag and every less significant one. */
export function visibleParts(format: ParsedFormat, hide: Hide | undefined): FormatPart[] {
    const hidden = hiddenTags(hide);
    return format.parts.filter((part) => !hidden.includes(part.tag));
}
