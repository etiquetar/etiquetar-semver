import { z } from "zod";
import { baseFormatSchema, formatNameSchema, namedFormatSchema } from "./schema.js";
import { HIDE_VALUES } from "./tags.js";

export * from "./format.js";
export * from "./schema.js";
export * from "./tags.js";
export * from "./template.js";

/**
 * Zod model of the complete configuration: the unwrapped `version` section of
 * `docs/etiquetar-semver.yml`. The YAML layer drops the `version:` key and
 * hands this object to the schema; there is no outer wrapper schema.
 *
 *   {
 *     format: "{major}.{minor}.{patch}",
 *     formats: { release: "v{version}", alpha: "{version}-alpha.{code}", ... },
 *     hide: "minor",
 *   }
 *
 * Fields:
 *
 * - `format` has a fallback but is always present after parsing. The input is
 *   a string; it is stored as connected separator+tag parts (see format.ts).
 *   It may contain any non-empty subset of `{major}`, `{minor}` and `{patch}`;
 *   missing components are read as zero. Each tag appears at most once.
 *   Adjacent markers need a separator made of literal text with no letters or
 *   numbers; `_` is allowed. `{version}` and `{code}` cannot be used here:
 *   `{version}` is what this template produces.
 * - `formats` has no fallback: absent when the user does not define it. Its
 *   values may consume `{version}`, `{major}`, `{minor}`, `{patch}` and
 *   `{code}` but define no variable of their own. A format name becomes the
 *   `format` field of a parsed version.
 * - `hide` has no fallback: absent means render exactly what `format` asks.
 *   "patch" hides patch when zero, "minor" hides minor and patch when both
 *   are zero. Hiding removes a tag together with the separator before it.
 *
 * Reading and writing use the same templates. On reading, "1.2.3-algo.4" is
 * matched against the named formats (whole string, most specific first) and
 * yields `{ major: 1, minor: 2, patch: 3, format: "algo", code: 4 }`. A plain
 * version such as "1.2.3" yields only `{ major, minor, patch }`: `format` and
 * `code` are optional (see `Version`). On writing, `format` renders the
 * core version as `{version}`; `{code}` starts
 * at 1 and increments from an existing code when re-tagging. Note that
 * `format` means the base template in the config but a key of `formats` in a
 * parsed version.
 */

export const versionConfigSchema = z
    .strictObject({
        /** Fallback is built in, so the parsed key is always present. */
        format: baseFormatSchema,
        /** No fallback: the key is absent when the user does not define it. */
        formats: z.record(formatNameSchema, namedFormatSchema).optional(),
        /** No fallback: absence means "show exactly what format asks for". */
        hide: z.enum(HIDE_VALUES).optional(),
    })
    .superRefine((config, ctx) => {
        if (!config.format || !Array.isArray(config.format.parts)) {
            return;
        }
        const base =
            config.format.parts.map((part) => `${part.separator}{${part.tag}}`).join("") +
            config.format.suffix;

        for (const [name, template] of Object.entries(config.formats ?? {})) {
            if (template.replaceAll("{version}", base) === base) {
                ctx.addIssue({
                    code: "custom",
                    message: `format '${name}' expands to the base format and cannot be read back`,
                });
            }
        }
    });

export type VersionConfig = z.infer<typeof versionConfigSchema>;
