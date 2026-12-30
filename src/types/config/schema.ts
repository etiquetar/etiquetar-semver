import { z } from "zod";
import {
    BASE_TAGS,
    DEFAULT_FORMAT,
    FORMAT_NAME,
    NAMED_FORMAT_TAGS,
    PLACEHOLDER_NAME,
    SEPARATOR,
} from "./tags.js";

/**
 * Scan a template into its literal segments and placeholders.
 * Kept in `types` so both schema validation and rendering share one scanner.
 */
export function analyzeTemplate(
    template: string,
):
    | { ok: true; prefix: string; placeholders: string[]; separators: string[]; suffix: string }
    | { ok: false; message: string } {
    const placeholders: string[] = [];
    const separators: string[] = [];
    let cursor = 0;
    let literalStart = 0;
    let prefix = "";

    while (cursor < template.length) {
        const char = template[cursor];
        if (char === "}") {
            return { ok: false, message: `unexpected '}' at index ${cursor}` };
        }
        if (char !== "{") {
            cursor++;
            continue;
        }
        const end = template.indexOf("}", cursor + 1);
        if (end === -1) {
            return { ok: false, message: `unclosed '{' at index ${cursor}` };
        }
        const name = template.slice(cursor + 1, end);
        if (!PLACEHOLDER_NAME.test(name)) {
            return {
                ok: false,
                message: `invalid placeholder name '{${name}}' at index ${cursor}`,
            };
        }
        const literal = template.slice(literalStart, cursor);
        if (placeholders.length === 0) {
            prefix = literal;
        } else {
            separators.push(literal);
        }
        placeholders.push(name);
        cursor = end + 1;
        literalStart = cursor;
    }
    return { ok: true, prefix, placeholders, separators, suffix: template.slice(literalStart) };
}

function reportBaseFormatIssues(
    info: { prefix: string; placeholders: string[]; separators: string[]; suffix: string },
    ctx: z.RefinementCtx,
): void {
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
    for (const [index, literal] of info.separators.entries()) {
        if (!SEPARATOR.test(literal)) {
            ctx.addIssue({
                code: "custom",
                message:
                    `invalid separator '${literal}' between placeholders ${index + 1} and ${index + 2}: ` +
                    `must be literal text with no letters or numbers`,
            });
        }
    }
    for (const literal of [info.prefix, info.suffix]) {
        if (literal && !SEPARATOR.test(literal)) {
            ctx.addIssue({
                code: "custom",
                message:
                    `invalid literal '${literal}': text around placeholders must be ` +
                    `literal text with no letters or numbers`,
            });
        }
    }
}

/** Base format: kept as a string so the config round-trips through YAML. */
export const baseFormatSchema = z
    .string()
    .min(1, "format must not be empty")
    .superRefine((value, ctx) => {
        const info = analyzeTemplate(value);
        if (!info.ok) {
            ctx.addIssue({
                code: "custom",
                message: `invalid placeholder syntax: ${info.message}`,
            });
            return;
        }
        for (const tag of info.placeholders) {
            if (!BASE_TAGS.includes(tag as (typeof BASE_TAGS)[number])) {
                ctx.addIssue({
                    code: "custom",
                    message: `unknown placeholder '{${tag}}'; allowed placeholders are {major}, {minor}, {patch}`,
                });
            }
        }
        reportBaseFormatIssues(info, ctx);
    })
    .default(DEFAULT_FORMAT);

/** Named formats are output only: they consume variables but define none. */
export const namedFormatSchema = z
    .string()
    .min(1, "a named format must not be empty")
    .superRefine((value, ctx) => {
        const info = analyzeTemplate(value);
        if (!info.ok) {
            ctx.addIssue({
                code: "custom",
                message: `invalid placeholder syntax: ${info.message}`,
            });
            return;
        }
        const allowed = NAMED_FORMAT_TAGS;
        const allowedList = allowed.map((tag) => `{${tag}}`).join(", ");
        for (const name of info.placeholders.filter(
            (tag) => !allowed.includes(tag as (typeof allowed)[number]),
        )) {
            ctx.addIssue({
                code: "custom",
                message: `unknown placeholder '{${name}}'; allowed placeholders are ${allowedList}`,
            });
        }
    });

/** A format name is the value stored in `format` after reading a version. */
export const formatNameSchema = z
    .string()
    .min(1, "a format name must not be empty")
    .regex(
        FORMAT_NAME,
        "a format name must be an identifier (letters, digits, '-' and '_', starting with a letter)",
    );
