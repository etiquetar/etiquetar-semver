import { describe, expect, it } from "vitest";
import { analyzeTemplate, DEFAULT_FORMAT, versionConfigSchema } from "./index.js";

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

    it("defaults format and does not invent formats or hide", () => {
        const parsed = versionConfigSchema.parse({});

        expect(parsed).toEqual({ format: DEFAULT_FORMAT });
        expect("formats" in parsed).toBe(false);
        expect("hide" in parsed).toBe(false);
    });

    it("keeps format as a string and named formats as raw templates", () => {
        const parsed = versionConfigSchema.parse(docsConfig);

        expect(parsed.format).toBe("{major}.{minor}.{patch}");
        expect(parsed.formats).toEqual(docsConfig.formats);
    });

    it("accepts a format with only some of the base tags", () => {
        expect(versionConfigSchema.parse({ format: "{major}.{minor}" }).format).toBe(
            "{major}.{minor}",
        );
    });

    it("rejects a format with no base tags", () => {
        const result = versionConfigSchema.safeParse({ format: "release" });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("at least one of {major}");
        }
    });

    it("rejects duplicated base tags", () => {
        const result = versionConfigSchema.safeParse({ format: "{major}.{major}.{patch}" });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("'{major}' at most once");
        }
    });

    it("rejects malformed placeholder syntax", () => {
        for (const format of ["{major.{minor}.{patch}", "{major}.{minor}.{patch}}"]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(false);
        }
    });

    it("rejects invalid literals around and between placeholders", () => {
        for (const format of [
            "v1{major}.{minor}.{patch}",
            "{major}.{minor}.{patch}2",
            "{major}{minor}.{patch}",
            "{major}v{minor}.{patch}",
            "{major}é{minor}.{patch}",
        ]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(false);
        }
    });

    it("accepts punctuation-only literals, including underscore", () => {
        for (const format of [
            "{major}.{minor}.{patch}",
            "{major}-{minor}-{patch}",
            "{major}::{minor}..{patch}",
            "{major}_{minor}.{patch}",
            ".{major}.{minor}.{patch}!",
        ]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(true);
        }
    });

    it("reports an invalid literal explicitly", () => {
        const result = versionConfigSchema.safeParse({ format: "{major}v{minor}.{patch}" });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("invalid separator 'v'");
        }
    });

    it("rejects placeholders that the base format cannot use", () => {
        for (const format of [".{version}", "{major}.{minor}.{patch}.{code}"]) {
            expect(versionConfigSchema.safeParse({ format }).success).toBe(false);
        }
    });

    it("requires exactly one {version} in named formats", () => {
        for (const template of ["{major}-{minor}", "{version}-{version}", "{version}"]) {
            expect(versionConfigSchema.safeParse({ formats: { a: template } }).success).toBe(false);
        }
        expect(versionConfigSchema.safeParse({ formats: { a: "v{version}" } }).success).toBe(true);
    });

    it("rejects unknown placeholders inside named formats", () => {
        const result = versionConfigSchema.safeParse({ formats: { algo: "{version}-{unknown}" } });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(messages(result.error.issues)).toContain("unknown placeholder '{unknown}'");
        }
    });

    it("rejects invalid format names, hide values and unknown keys", () => {
        expect(
            versionConfigSchema.safeParse({ formats: { "bad name": "v{version}" } }).success,
        ).toBe(false);
        expect(versionConfigSchema.safeParse({ hide: "none" }).success).toBe(false);
        expect(versionConfigSchema.safeParse({ version: {} }).success).toBe(false);
        expect(versionConfigSchema.safeParse({ unknown: true }).success).toBe(false);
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

    it("reports unbalanced braces and invalid names", () => {
        expect(analyzeTemplate("{major").ok).toBe(false);
        expect(analyzeTemplate("1.2.3}").ok).toBe(false);
        expect(analyzeTemplate("{1bad}").ok).toBe(false);
    });
});
