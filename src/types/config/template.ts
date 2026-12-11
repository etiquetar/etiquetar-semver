import type { z } from "zod";
import { PLACEHOLDER_NAME } from "./tags.js";

/**
 * One scan of a template, shared by validation and by `splitFormat`.
 *
 * `prefix` is the literal text before the first marker, `suffix` is the text
 * after the last one, and `separators[i]` is the literal text between marker
 * `i` and marker `i + 1`. Duplicate names are reported as duplicates; callers
 * decide what is valid for the field they are validating.
 */
export type PlaceholderAnalysis =
    | {
          ok: true;
          prefix: string;
          placeholders: string[];
          separators: string[];
          suffix: string;
      }
    | { ok: false; message: string };

/** The useful part of a successful scan. */
export interface TemplateInfo {
    prefix: string;
    placeholders: string[];
    separators: string[];
    suffix: string;
}

export function analyzeTemplate(template: string): PlaceholderAnalysis {
    const placeholders: string[] = [];
    const separators: string[] = [];
    let prefix = "";
    let literal = "";
    let index = 0;

    while (index < template.length) {
        const char = template[index];

        if (char === "}") {
            return { ok: false, message: `unexpected '}' at index ${index}` };
        }

        if (char !== "{") {
            literal += char;
            index += 1;
            continue;
        }

        const end = template.indexOf("}", index + 1);
        if (end === -1) {
            return { ok: false, message: `unclosed '{' at index ${index}` };
        }

        const name = template.slice(index + 1, end);
        if (!PLACEHOLDER_NAME.test(name)) {
            return { ok: false, message: `invalid placeholder name '{${name}}' at index ${index}` };
        }

        if (placeholders.length === 0) {
            prefix = literal;
        } else {
            separators.push(literal);
        }
        placeholders.push(name);
        literal = "";
        index = end + 1;
    }

    return { ok: true, prefix, placeholders, separators, suffix: literal };
}

/** Report syntax/name issues once and hand the scan back to the caller. */
export function collectTemplateIssues(
    value: string,
    allowed: readonly string[],
    ctx: z.RefinementCtx,
): TemplateInfo | undefined {
    const analysis = analyzeTemplate(value);

    if (!analysis.ok) {
        ctx.addIssue({
            code: "custom",
            message: `invalid placeholder syntax: ${analysis.message}`,
        });
        return undefined;
    }

    for (const name of analysis.placeholders) {
        if (!allowed.includes(name)) {
            ctx.addIssue({
                code: "custom",
                message: `unknown placeholder '{${name}}'; allowed placeholders are ${allowed
                    .map((tag) => `{${tag}}`)
                    .join(", ")}`,
            });
        }
    }

    return {
        prefix: analysis.prefix,
        placeholders: analysis.placeholders,
        separators: analysis.separators,
        suffix: analysis.suffix,
    };
}
