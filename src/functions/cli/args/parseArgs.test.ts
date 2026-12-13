import { describe, expect, it } from "vitest";
import { parseArgs } from "./parseArgs.js";

describe("parseArgs", () => {
    it("parses the config path, component flag and version", () => {
        expect(parseArgs(["--config", "semver.yml", "--minor", "1.2.3"])).toEqual({
            config: "semver.yml",
            component: "minor",
            version: "1.2.3",
        });
        expect(parseArgs(["-c", "semver.json", "--patch", "1.2.3"])).toEqual({
            config: "semver.json",
            component: "patch",
            version: "1.2.3",
        });
        expect(parseArgs(["--major", "1.2.3"])).toEqual({ component: "major", version: "1.2.3" });
    });

    it("accepts --config=<path> but not -c=<path>", () => {
        expect(parseArgs(["--config=semver.toml", "--major", "1.2.3"]).config).toBe("semver.toml");
        expect(() => parseArgs(["-c=semver.toml", "--major", "1.2.3"])).toThrow(
            /unexpected argument/,
        );
    });

    it("parses --hide and --hide=<value>", () => {
        expect(parseArgs(["--hide", "patch", "--major", "1.2.3"]).hide).toBe("patch");
        expect(parseArgs(["--hide=minor", "--major", "1.2.3"]).hide).toBe("minor");
        expect(parseArgs(["--major", "1.2.3"]).hide).toBeUndefined();
    });

    it("rejects missing, duplicated or unknown arguments", () => {
        expect(() => parseArgs(["1.2.3"])).toThrow(/one of --major/);
        expect(() => parseArgs(["--major"])).toThrow(/expected a version/);
        expect(() => parseArgs(["--config"])).toThrow(/requires a path/);
        expect(() => parseArgs(["--major", "--minor", "1.2.3"])).toThrow(/only one component/);
        expect(() => parseArgs(["--hide", "--major", "1.2.3"])).toThrow(/requires one of/);
        expect(() => parseArgs(["--hide=minorx", "--major", "1.2.3"])).toThrow(/requires one of/);
        expect(() => parseArgs(["--hide", "patch", "--hide", "minor", "--major", "1.2.3"])).toThrow(
            /only one --hide/,
        );
        expect(() => parseArgs(["--major", "1.2.3", "extra"])).toThrow(/unexpected argument/);
    });
});
