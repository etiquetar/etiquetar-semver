import { collectTemplateIssues } from "@function/utils/template/index.js";
import { z } from "zod";
import { splitFormat } from "./format.js";
import { BASE_TAGS, DEFAULT_FORMAT, FORMAT_NAME, NAMED_FORMAT_TAGS, SEPARATOR } from "./tags.js";
import type { TemplateInfo } from "./template.js";

/** Report the rules that apply only to the base `format` field. */
function reportBaseFormatIssues(info: TemplateInfo, ctx: z.RefinementCtx): void {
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
}

const baseFormatInputSchema = z
    .string()
    .min(1, "format must not be empty")
    .superRefine((value, ctx) => {
        const info = collectTemplateIssues(value, BASE_TAGS, ctx);
        if (info) {
            reportBaseFormatIssues(info, ctx);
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
