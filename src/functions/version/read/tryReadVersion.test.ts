import { describe, expect, it } from "vitest";
import { UnreadableVersionError } from "../errors/index.js";
import { isVersion } from "./isVersion.js";
import { readVersion } from "./readVersion.js";
import { tryReadVersion } from "./tryReadVersion.js";

describe("tryReadVersion and isVersion", () => {
    it("returns both result branches", () => {
        expect(tryReadVersion("1.2.3")).toEqual({
            ok: true,
            version: { major: 1, minor: 2, patch: 3 },
        });
        expect(tryReadVersion("nope")).toEqual({
            ok: false,
            reason: "Cannot read version 'nope' with the current configuration",
        });
    });

    it("keeps readVersion throwing with the same message and error name", () => {
        expect(() => readVersion("nope")).toThrow(UnreadableVersionError);
        try {
            readVersion("nope");
        } catch (error) {
            expect((error as Error).name).toBe("UnreadableVersionError");
            expect((error as Error).message).toBe(
                "Cannot read version 'nope' with the current configuration",
            );
        }
    });

    it("narrows parsed values", () => {
        expect(isVersion({ major: 1, minor: 2, patch: 3 })).toBe(true);
        expect(isVersion({ major: 1, minor: 2, patch: "3" })).toBe(false);
        expect(isVersion(null)).toBe(false);
        expect(isVersion({ major: 1, minor: 2, patch: 3, format: "alpha", code: 1 })).toBe(true);
    });
});
