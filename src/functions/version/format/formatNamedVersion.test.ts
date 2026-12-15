import { beforeEach, describe, expect, it } from "vitest";
import { loadConfig, parseConfig, resetConfig } from "../../config/index.js";
import { UnknownFormatError } from "../errors/index.js";
import { formatNamedVersion, renderVersion } from "./formatNamedVersion.js";

const config = {
    format: "{major}.{minor}.{patch}",
    formats: { release: "v{version}", alpha: "{version}-alpha.{code}" },
};

describe("formatNamedVersion", () => {
    beforeEach(() => resetConfig());

    it("renders stable and prerelease formats", () => {
        loadConfig(config);
        const version = { major: 1, minor: 2, patch: 3, format: "alpha", code: 4 };

        expect(formatNamedVersion(version, "release")).toBe("v1.2.3");
        expect(formatNamedVersion(version, "alpha")).toBe("1.2.3-alpha.4");
        expect(formatNamedVersion({ ...version, code: undefined }, "alpha")).toBe("1.2.3-alpha.1");
    });

    it("uses the base format and hide through {version}", () => {
        loadConfig({ ...config, format: "v{major}_{minor}.{patch}", hide: "patch" });
        const version = { major: 1, minor: 2, patch: 0 };

        expect(formatNamedVersion(version, "alpha")).toBe("v1_2-alpha.1");
    });

    it("reports unknown formats with the available names", () => {
        loadConfig(config);

        try {
            formatNamedVersion({ major: 1, minor: 2, patch: 3 }, "missing");
            throw new Error("expected an error");
        } catch (error) {
            expect(error).toBeInstanceOf(UnknownFormatError);
            expect((error as UnknownFormatError).name).toBe("UnknownFormatError");
            expect((error as UnknownFormatError).message).toContain("alpha, release");
        }
    });

    it("lists no available names when formats are absent", () => {
        try {
            formatNamedVersion({ major: 1, minor: 2, patch: 3 }, "alpha", parseConfig({}));
            throw new Error("expected an error");
        } catch (error) {
            expect((error as Error).message).toContain("(none)");
        }
    });

    it("renders the format carried by a parsed version", () => {
        loadConfig(config);
        expect(renderVersion({ major: 1, minor: 2, patch: 3, format: "release" })).toBe("v1.2.3");
        expect(() => renderVersion({ major: 1, minor: 2, patch: 3 })).toThrow(/no named format/);
    });
});
