import { beforeEach, describe, expect, it } from "vitest";
import { loadConfig, parseConfig, resetConfig } from "../config/index.js";
import { retagVersion } from "./retagVersion.js";

const config = {
    format: "{major}.{minor}.{patch}",
    formats: { release: "v{version}", alpha: "{version}-alpha.{code}" },
};

describe("retagVersion", () => {
    beforeEach(() => resetConfig());

    it("starts a prerelease at code 1 and increments on re-tag", () => {
        loadConfig(config);

        expect(retagVersion("1.2.3", "alpha")).toEqual({
            major: 1,
            minor: 2,
            patch: 3,
            format: "alpha",
            code: 1,
        });
        expect(retagVersion("1.2.3-alpha.4", "alpha")).toEqual({
            major: 1,
            minor: 2,
            patch: 3,
            format: "alpha",
            code: 5,
        });
    });

    it("resets the code when switching channel and omits it for stable formats", () => {
        loadConfig(config);

        expect(retagVersion("1.2.3-alpha.4", "release")).toEqual({
            major: 1,
            minor: 2,
            patch: 3,
            format: "release",
        });
    });

    it("accepts a parsed version and an explicit config", () => {
        expect(
            retagVersion({ major: 2, minor: 0, patch: 0 }, "alpha", parseConfig(config)),
        ).toEqual({
            major: 2,
            minor: 0,
            patch: 0,
            format: "alpha",
            code: 1,
        });
    });

    it("rejects an unknown format", () => {
        expect(() => retagVersion("1.2.3", "missing", parseConfig(config))).toThrow(
            /unknown format 'missing'/,
        );
    });
});
