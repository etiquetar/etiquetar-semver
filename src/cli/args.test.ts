import { describe, expect, it } from "vitest";
import { parseArgs } from "./args.js";

describe("parseArgs", () => {
    it("parses a bare version", () => {
        expect(parseArgs(["1.2.3"])).toEqual({ version: "1.2.3" });
    });

    it("parses options in both forms", () => {
        expect(parseArgs(["-c", "etiquetar.yml", "--minor", "1.2.3"])).toEqual({
            config: "etiquetar.yml",
            component: "minor",
            version: "1.2.3",
        });
        expect(
            parseArgs(["--config=etiquetar.yml", "--format=alpha", "--hide=patch", "1.2.3"]),
        ).toEqual({
            config: "etiquetar.yml",
            format: "alpha",
            hide: "patch",
            version: "1.2.3",
        });
    });

    it("rejects conflicting or invalid flags", () => {
        expect(() => parseArgs(["--major", "--patch", "1.2.3"])).toThrow();
        expect(() => parseArgs(["--major", "--format", "alpha", "1.2.3"])).toThrow();
        expect(() => parseArgs(["--hide", "nope", "1.2.3"])).toThrow(/--hide/);
        expect(() => parseArgs(["--format", "bad name", "1.2.3"])).toThrow(/--format/);
        expect(() => parseArgs(["-c", "a.yml", "--config", "b.yml", "1.2.3"])).toThrow();
        expect(() => parseArgs([])).toThrow(/version string/);
        expect(() => parseArgs(["1.2.3", "2.3.4"])).toThrow(/version string/);
        expect(() => parseArgs(["--unknown", "1.2.3"])).toThrow(/unexpected/);
    });
});
