import { beforeEach, describe, expect, it } from "vitest";
import { loadConfig, resetConfig } from "../../config/index.js";
import { readVersion } from "./index.js";

describe("readVersion", () => {
    beforeEach(() => resetConfig());

    it("reads a plain version with the default configuration", () => {
        loadConfig();

        expect(readVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3 });
    });

    it("reads the named format and its code", () => {
        loadConfig({ formats: { alpha: "{version}-alpha.{code}" } });

        expect(readVersion("1.2.3-alpha.4")).toEqual({
            major: 1,
            minor: 2,
            patch: 3,
            format: "alpha",
            code: 4,
        });
    });

    it("reads a named format that has no code", () => {
        loadConfig({ formats: { release: "v{version}" } });

        expect(readVersion("v1.2.3")).toEqual({ major: 1, minor: 2, patch: 3, format: "release" });
    });

    it("accepts a hidden patch as zero without rejecting the full version", () => {
        loadConfig({ hide: "patch" });

        expect(readVersion("1.2")).toEqual({ major: 1, minor: 2, patch: 0 });
        expect(readVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3 });
    });

    it("accepts hidden minor and patch as zero", () => {
        loadConfig({ hide: "minor" });

        expect(readVersion("1")).toEqual({ major: 1, minor: 0, patch: 0 });
        expect(readVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3 });
    });

    it("reads a prerelease whose core version uses the hidden parts", () => {
        loadConfig({ formats: { alpha: "{version}-alpha.{code}" }, hide: "patch" });

        expect(readVersion("1.2-alpha.4")).toEqual({
            major: 1,
            minor: 2,
            patch: 0,
            format: "alpha",
            code: 4,
        });
    });

    it("honours a custom base format, including prefix, suffix and separators", () => {
        loadConfig({ format: "v{major}_{minor}.{patch}!" });

        expect(readVersion("v1_2.3!")).toEqual({ major: 1, minor: 2, patch: 3 });
    });

    it("reads partial formats, treating absent components as zero", () => {
        loadConfig({ format: "{major}.{minor}" });
        expect(readVersion("1.2")).toEqual({ major: 1, minor: 2, patch: 0 });

        loadConfig({ format: "{major}" });
        expect(readVersion("1")).toEqual({ major: 1, minor: 0, patch: 0 });

        loadConfig({ format: "{patch}" });
        expect(readVersion("7")).toEqual({ major: 0, minor: 0, patch: 7 });
    });

    it("reads a named format built on a partial core", () => {
        loadConfig({ format: "{major}.{minor}", formats: { alpha: "{version}-alpha.{code}" } });

        expect(readVersion("1.2-alpha.3")).toEqual({
            major: 1,
            minor: 2,
            patch: 0,
            format: "alpha",
            code: 3,
        });
    });

    it("prefers the longest matching named format", () => {
        loadConfig({
            formats: {
                alpha: "{version}-alpha.{code}",
                hotfix: "{version}-alpha.{code}.hotfix",
            },
        });

        expect(readVersion("1.2.3-alpha.4.hotfix")).toMatchObject({
            format: "hotfix",
            code: 4,
        });
    });

    it("requires repeated codes to agree", () => {
        loadConfig({ formats: { alpha: "{version}-alpha.{code}+{code}" } });

        expect(readVersion("1.2.3-alpha.4+4")).toMatchObject({ format: "alpha", code: 4 });
        expect(() => readVersion("1.2.3-alpha.4+5")).toThrow(/Cannot read version/);
    });

    it("rejects strings that no template matches", () => {
        loadConfig();

        expect(() => readVersion("1.2")).toThrow(/Cannot read version/);
        expect(() => readVersion("1.2.x")).toThrow(/Cannot read version/);
        expect(() => readVersion("1.2.3-alpha.4")).toThrow(/Cannot read version/);
    });

    it("works without loadConfig, using the built-in default", () => {
        expect(readVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3 });

        loadConfig({ formats: { alpha: "{version}-alpha.{code}" } });
        resetConfig();
        expect(readVersion("1.2.3")).toEqual({ major: 1, minor: 2, patch: 3 });
        expect(() => readVersion("1.2.3-alpha.4")).toThrow(/Cannot read version/);
    });

    it("reads a plain version when no named formats are configured", () => {
        loadConfig({ hide: "patch" });

        expect(readVersion("1.2")).toEqual({ major: 1, minor: 2, patch: 0 });
    });
});
