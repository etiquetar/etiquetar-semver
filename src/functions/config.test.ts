import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { parseYamlDocument, readConfig, writeConfig } from "./config.js";

const directories: string[] = [];

function configFile(name: string, content: string): string {
    const dir = mkdtempSync(join(tmpdir(), "etiquetar-semver-"));
    directories.push(dir);
    const path = join(dir, name);
    writeFileSync(path, content, "utf8");
    return path;
}

afterEach(() => {
    while (directories.length > 0) {
        const dir = directories.pop();
        if (dir) {
            rmSync(dir, { recursive: true, force: true });
        }
    }
});

describe("writeConfig", () => {
    it("applies defaults and keeps format as a round-trippable string", () => {
        const config = writeConfig({});

        expect(config).toEqual({ format: "{major}.{minor}.{patch}" });
        expect(writeConfig(config)).toEqual(config);
    });

    it("accepts named formats and hide", () => {
        const config = writeConfig({
            format: "{major}.{minor}.{patch}",
            formats: { alpha: "{version}-alpha.{code}" },
            hide: "patch",
        });

        expect(config.formats?.alpha).toBe("{version}-alpha.{code}");
        expect(config.hide).toBe("patch");
    });

    it("rejects invalid literals before, between and after placeholders", () => {
        for (const format of [
            "v1{major}.{minor}.{patch}",
            "{major}.{minor}.{patch}2",
            "{major}v{minor}.{patch}",
            "{major}{minor}.{patch}",
        ]) {
            expect(() => writeConfig({ format })).toThrow();
        }
    });

    it("rejects hide when hidden tags are absent or out of order", () => {
        expect(() => writeConfig({ format: "{major}.{minor}", hide: "patch" })).toThrow();
        expect(() => writeConfig({ format: "{patch}.{minor}.{major}", hide: "minor" })).toThrow();
        expect(() => writeConfig({ format: "{major}.{patch}.{minor}", hide: "minor" })).toThrow();
    });

    it("rejects named formats without exactly one {version}", () => {
        expect(() => writeConfig({ formats: { a: "{major}-{minor}" } })).toThrow(/exactly once/);
        expect(() => writeConfig({ formats: { a: "{version}-{version}-alpha.{code}" } })).toThrow(
            /exactly once/,
        );
        expect(() => writeConfig({ formats: { a: "{version}" } })).toThrow(/cannot be read back/);
    });

    it("rejects unknown keys and invalid names", () => {
        expect(() => writeConfig({ unknown: true })).toThrow();
        expect(() => writeConfig({ formats: { "bad name": "v{version}" } })).toThrow();
        expect(() => writeConfig({ hide: "none" })).toThrow();
    });
});

describe("readConfig", () => {
    it("returns the built-in default when no path is given", () => {
        expect(readConfig()).toEqual(writeConfig({}));
    });

    it("reads a YAML file's version section", () => {
        const path = configFile("etiquetar.yml", "version:\n    hide: minor\n");

        expect(readConfig(path)).toEqual({ format: "{major}.{minor}.{patch}", hide: "minor" });
    });

    it("reads a YAML document via parseYamlDocument", () => {
        expect(parseYamlDocument("version:\n    format: '{major}.{minor}'\n")).toEqual({
            format: "{major}.{minor}",
        });
    });

    it("rejects a document that is not an object", () => {
        expect(() => parseYamlDocument("- one\n- two\n")).toThrow(/must be an object/);
    });
});
