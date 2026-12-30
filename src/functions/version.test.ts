import { describe, expect, it } from "vitest";
import { writeConfig } from "./config.js";
import { UnknownFormatError, UnreadableVersionError } from "./errors.js";
import { nextVersion, type VersionChange } from "./version.js";

const config = writeConfig({
    format: "{major}.{minor}.{patch}",
    formats: { release: "v{version}", alpha: "{version}-alpha.{code}" },
});

describe("nextVersion", () => {
    it("bumps a component", () => {
        expect(nextVersion("1.2.3", { bump: "minor" }, config)).toBe("1.3.0");
        expect(nextVersion("1.2.3", { bump: "major" }, config)).toBe("2.0.0");
        expect(nextVersion("1.2.3", { bump: "patch" }, config)).toBe("1.2.4");
    });

    it("retags a named format and advances the code", () => {
        expect(nextVersion("1.2.3", { format: "alpha" }, config)).toBe("1.2.3-alpha.1");
        expect(nextVersion("1.2.3-alpha.4", { format: "alpha" }, config)).toBe("1.2.3-alpha.5");
        expect(nextVersion("1.2.3-alpha.4", { format: "release" }, config)).toBe("v1.2.3");
    });

    it("promotes a prerelease to the stable core on bump", () => {
        expect(nextVersion("1.2.3-alpha.4", { bump: "patch" }, config)).toBe("1.2.4");
    });

    it("applies hide only when the hidden components are zero", () => {
        const hidden = writeConfig({ hide: "patch" });
        expect(nextVersion("1.2.0", { bump: "major" }, hidden)).toBe("2.0");
        expect(nextVersion("1.2.0", { bump: "patch" }, hidden)).toBe("1.2.1");
        expect(nextVersion("1.2.0", { bump: "major" }, hidden, { hide: null })).toBe("2.0.0");
        expect(nextVersion("1.2.0", { bump: "major" }, hidden, { hide: "minor" })).toBe("2");
    });

    it("reads hidden components as zero", () => {
        const hidden = writeConfig({ hide: "minor" });
        expect(nextVersion("1", { bump: "patch" }, hidden)).toBe("1.0.1");
    });

    it("reports input and format errors with context", () => {
        try {
            nextVersion("nope", { bump: "patch" }, config);
            expect.unreachable();
        } catch (error) {
            expect(error).toBeInstanceOf(UnreadableVersionError);
            expect((error as UnreadableVersionError).input).toBe("nope");
            expect((error as UnreadableVersionError).templates.length).toBeGreaterThan(0);
        }
        try {
            nextVersion("1.2.3", { format: "missing" }, config);
            expect.unreachable();
        } catch (error) {
            expect(error).toBeInstanceOf(UnknownFormatError);
            expect((error as UnknownFormatError).available).toEqual(["alpha", "release"]);
        }
    });

    it("rejects bumping a component absent from format", () => {
        const partial = writeConfig({ format: "{major}.{minor}" });
        expect(() => nextVersion("1.2", { bump: "patch" } as VersionChange, partial)).toThrow(
            /not available/,
        );
    });
});
