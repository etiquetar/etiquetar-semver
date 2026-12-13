import type { z } from "zod";
import type { TemplateInfo } from "../../../types/config/template.js";
import { analyzeTemplate } from "./analyzeTemplate.js";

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

    const allowedList = allowed.map((tag) => `{${tag}}`).join(", ");
    const unknown = analysis.placeholders.filter((name) => !allowed.includes(name));
    for (const name of unknown) {
        ctx.addIssue({
            code: "custom",
            message: `unknown placeholder '{${name}}'; allowed placeholders are ${allowedList}`,
        });
    }

    return {
        prefix: analysis.prefix,
        placeholders: analysis.placeholders,
        separators: analysis.separators,
        suffix: analysis.suffix,
    };
}
