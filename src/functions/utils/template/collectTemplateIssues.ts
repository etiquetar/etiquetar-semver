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
