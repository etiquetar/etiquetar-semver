import { z } from "zod";
import { analyzeTemplate, collectTemplateIssues } from "../../functions/utils/template/index.js";
import {
    BASE_TAGS,
    type BaseTag,
    DEFAULT_FORMAT,
    FORMAT_NAME,
    type Hide,
    NAMED_FORMAT_TAGS,
    SEPARATOR,
} from "./tags.js";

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
        parts: analysis.placeholders.map((tag, index) => {
            const separator = index === 0 ? analysis.prefix : analysis.separators[index - 1];
            return { tag: tag as BaseTag, separator: separator ?? "" };
        }),
        suffix: analysis.suffix,
    };
}

/** Parts that survive `hide`; "minor" hides both minor and patch. */
export function visibleParts(format: ParsedFormat, hide: Hide | undefined): FormatPart[] {
    if (hide === "minor") {
        return format.parts.filter((part) => part.tag !== "minor" && part.tag !== "patch");
    }
    if (hide === "patch") {
        return format.parts.filter((part) => part.tag !== "patch");
    }
    return format.parts;
}

const baseFormatInputSchema = z
    .string()
    .min(1, "format must not be empty")
    .superRefine((value, ctx) => {
        const info = collectTemplateIssues(value, BASE_TAGS, ctx);
        if (!info) {
            return;
        }

        if (info.placeholders.length === 0) {
            ctx.addIssue({
                code: "custom",
                message: "format must contain at least one of {major}, {minor} or {patch}",
            });
        }

        for (const tag of BASE_TAGS) {
            const count = info.placeholders.filter((name) => name === tag).length;
            if (count > 1) {
                ctx.addIssue({
                    code: "custom",
                    message: `format must contain '{${tag}}' at most once, found ${count}`,
                });
            }
        }

        for (const separator of info.separators) {
            if (!SEPARATOR.test(separator)) {
                ctx.addIssue({
                    code: "custom",
                    message:
                        `invalid separator '${separator}': separators between placeholders must be ` +
                        `non-empty literal text with no letters or numbers`,
                });
            }
        }
    });

/** Apply the fallback, validate the raw string, then store the connected parts. */
export const baseFormatSchema = baseFormatInputSchema
    .default(DEFAULT_FORMAT)
    .transform(splitFormat);

/** Named formats are output only: they consume variables but define none. */
export const namedFormatSchema = z
    .string()
    .min(1, "a named format must not be empty")
    .superRefine((value, ctx) => {
        collectTemplateIssues(value, NAMED_FORMAT_TAGS, ctx);
    });

/** A format name is the value stored in `format` after reading a version. */
export const formatNameSchema = z
    .string()
    .min(1, "a format name must not be empty")
    .regex(
        FORMAT_NAME,
        "a format name must be an identifier (letters, digits, '-' and '_', starting with a letter)",
    );
