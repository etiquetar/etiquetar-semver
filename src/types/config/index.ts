import { z } from "zod";
import {
    analyzeTemplate,
    baseFormatSchema,
    formatNameSchema,
    namedFormatSchema,
} from "./schema.js";
import { HIDE_VALUES } from "./tags.js";

export * from "./format.js";
export * from "./schema.js";
export * from "./tags.js";
export * from "./template.js";

/**
 * Zod model of the `version` section of a YAML configuration document:
 *
 *   {
 *     format: "{major}.{minor}.{patch}",
 *     formats: { release: "v{version}", alpha: "{version}-alpha.{code}" },
 *     hide: "minor",
 *   }
 *
 * - `format` is a string with a non-empty subset of `{major}`, `{minor}` and
 *   `{patch}`, each at most once, joined by literal text with no letters or
 *   numbers. It has a built-in fallback and always appears after parsing.
 * - `formats` maps names to output templates consuming `{version}`,
 *   `{major}`, `{minor}`, `{patch}` and `{code}`. Each consumes `{version}`
 *   exactly once so reading a version is unambiguous.
 * - `hide` is `patch` or `minor`: when that component and every less
 *   significant one is zero, they are dropped together with their separators.
 *   It requires the hidden tags to be present in `format`, in canonical order.
 */
export const versionConfigSchema = z
    .strictObject({
        format: baseFormatSchema,
        formats: z.record(formatNameSchema, namedFormatSchema).optional(),
        hide: z.enum(HIDE_VALUES).optional(),
    })
    .superRefine((config, ctx) => {
        const baseAnalysis = analyzeTemplate(config.format);
        if (!baseAnalysis.ok) {
            return;
        }
        const baseTags = baseAnalysis.placeholders;

        if (config.hide) {
            const hidden = config.hide === "minor" ? ["minor", "patch"] : ["patch"];
            const tail = baseTags.slice(-hidden.length);
            if (hidden.some((tag, index) => tail[index] !== tag)) {
                ctx.addIssue({
                    code: "custom",
                    message: `hide '${config.hide}' requires {${hidden.join("} then {")}} as the last tags of format`,
                });
            }
        }

        for (const [name, template] of Object.entries(config.formats ?? {})) {
            const info = analyzeTemplate(template);
            if (!info.ok) {
                continue;
            }
            const versions = info.placeholders.filter((tag) => tag === "version").length;
            if (versions !== 1) {
                ctx.addIssue({
                    code: "custom",
                    message: `format '${name}' must contain {version} exactly once`,
                });
                continue;
            }
            if (template.replace("{version}", config.format) === config.format) {
                ctx.addIssue({
                    code: "custom",
                    message: `format '${name}' expands to the base format and cannot be read back`,
                });
            }
        }
    });

export type VersionConfig = z.infer<typeof versionConfigSchema>;
