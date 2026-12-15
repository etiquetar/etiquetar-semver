import { analyzeTemplate } from "@function/utils/index.js";
import { describe, expect, it } from "vitest";
import { DEFAULT_FORMAT, splitFormat, versionConfigSchema, visibleParts } from "./index.js";

/** The `version` section of `docs/etiquetar-semver.yml` after YAML unwrapping. */
const docsConfig = {
    format: "{major}.{minor}.{patch}",
    formats: {
        release: "v{version}",
        alpha: "{version}-alpha.{code}",
        beta: "{version}-beta.{code}",
        rc: "{version}-rc.{code}",
        nightly: "{version}-nightly.{code}",
    },
    hide: "minor",
};

function messages(issues: { message: string }[]): string {
    return issues.map((issue) => issue.message).join(" ");
}

describe("versionConfigSchema", () => {
    it("accepts the documented configuration", () => {
        expect(versionConfigSchema.safeParse(docsConfig).success).toBe(true);
    });

    it("always provides format as parts, but does not invent formats or hide", () => {
        const parsed = versionConfigSchema.parse({});

        expect(parsed.format).toEqual({
            parts: [
                { tag: "major", separator: "" },
                { tag: "minor", separator: "." },
                { tag: "patch", separator: "." },
            ],
            suffix: "",
        });
        expect("formats" in parsed).toBe(false);
        expect("hide" in parsed).toBe(false);
    });

    it("keeps named formats as raw output templates", () => {
        expect(versionConfigSchema.parse({ formats: docsConfig.formats }).formats).toEqual(
            docsConfig.formats,
        );
    });

    it("accepts a format with only some of the base tags", () => {
        const parsed = versionConfigSchema.parse({ format: "{major}.{minor}" });

        expect(parsed.format.parts.map((part) => part.tag)).toEqual(["major", "minor"]);
    });

    it("rejects a format with no base tags", () => {
        const result = versionConfigSchema.safeParse({ format: "release" });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("at least one of {major}");
        }
    });

    it("rejects a duplicated base tag", () => {
        const result = versionConfigSchema.safeParse({ format: "{major}.{major}.{patch}" });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("'{major}' at most once");
        }
    });

    it("rejects invalid tags when splitFormat is called directly", () => {
        expect(() => splitFormat("{version}")).toThrow(/invalid base tag/);
    });

    it("rejects a named format that expands to the base format", () => {
        const result = versionConfigSchema.safeParse({ formats: { custom: "{version}" } });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("cannot be read back");
        }
    });

    it("rejects placeholders that the base format cannot use", () => {
        for (const format of ["v{version}", "{major}.{minor}.{patch}.{code}"]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(false);
        }
    });

    it("rejects malformed placeholder syntax", () => {
        for (const format of ["{major.{minor}.{patch}", "{major}.{minor}.{patch}}"]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(false);
        }
    });

    it("accepts punctuation-only separators, including underscore", () => {
        for (const format of [
            "{major}.{minor}.{patch}",
            "{major}-{minor}-{patch}",
            "{major}::{minor}..{patch}",
            "{major}_{minor}.{patch}",
            "v{major}.{minor}.{patch}!",
        ]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(true);
        }
    });

    it("rejects missing or non-punctuation separators between base tags", () => {
        for (const format of [
            "{major}{minor}.{patch}",
            "{major}v{minor}.{patch}",
            "{major}1{minor}.{patch}",
            "{major}é{minor}.{patch}",
        ]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(false);
        }
    });

    it("reports an invalid separator explicitly", () => {
        const result = versionConfigSchema.safeParse({ format: "{major}v{minor}.{patch}" });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("invalid separator 'v'");
        }
    });

    it("allows version, code and base tags inside named formats", () => {
        const result = versionConfigSchema.safeParse({
            formats: {
                algo: "{version}-algo.{code}",
                custom: "{major}-{minor}-{patch}",
            },
        });

        expect(result.success).toBe(true);
    });

    it("rejects unknown placeholders inside named formats", () => {
        const result = versionConfigSchema.safeParse({
            formats: { algo: "{version}-{unknown}" },
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("unknown placeholder '{unknown}'");
        }
    });

    it("rejects invalid format names and hide values", () => {
        expect(
            versionConfigSchema.safeParse({ formats: { "bad name": "{version}" } }).success,
        ).toBe(false);
        expect(versionConfigSchema.safeParse({ hide: "none" }).success).toBe(false);
    });

    it("rejects unknown configuration keys", () => {
        expect(versionConfigSchema.safeParse({ version: {} }).success).toBe(false);
        expect(versionConfigSchema.safeParse({ unknown: true }).success).toBe(false);
    });
});

describe("splitFormat and visibleParts", () => {
    it("splits a template into connected separator+tag parts", () => {
        expect(splitFormat("v{major}_{minor}::{patch}!")).toEqual({
            parts: [
                { tag: "major", separator: "v" },
                { tag: "minor", separator: "_" },
                { tag: "patch", separator: "::" },
            ],
            suffix: "!",
        });
        expect(splitFormat(DEFAULT_FORMAT).parts).toHaveLength(3);
    });

    it("drops a hidden tag together with the separator before it", () => {
        const format = splitFormat("{major}-{minor}--{patch}!");

        expect(visibleParts(format, "patch")).toEqual([
            { tag: "major", separator: "" },
            { tag: "minor", separator: "-" },
        ]);
        expect(visibleParts(format, "minor")).toEqual([{ tag: "major", separator: "" }]);
        expect(visibleParts(format, undefined)).toEqual(format.parts);
        expect(format.suffix).toBe("!");
    });

    it("does not leave a trailing dot when patch is hidden", () => {
        expect(visibleParts(splitFormat(DEFAULT_FORMAT), "patch")).toEqual([
            { tag: "major", separator: "" },
            { tag: "minor", separator: "." },
        ]);
    });
});

describe("analyzeTemplate", () => {
    it("lists placeholders and separators in order, including duplicates", () => {
        expect(analyzeTemplate("{version}-alpha.{code}-{code}")).toEqual({
            ok: true,
            prefix: "",
            placeholders: ["version", "code", "code"],
            separators: ["-alpha.", "-"],
            suffix: "",
        });
    });

    it("keeps literal text outside the placeholders separate from separators", () => {
        expect(analyzeTemplate("v{major}.{minor}.{patch}!")).toEqual({
            ok: true,
            prefix: "v",
            placeholders: ["major", "minor", "patch"],
            separators: [".", "."],
            suffix: "!",
        });
    });

    it("reports unbalanced braces and invalid names", () => {
        expect(analyzeTemplate("{major").ok).toBe(false);
        expect(analyzeTemplate("1.2.3}").ok).toBe(false);
        expect(analyzeTemplate("{1bad}").ok).toBe(false);
    });
});
