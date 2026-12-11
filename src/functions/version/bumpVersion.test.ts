import { describe, expect, it } from "vitest";
import { bumpVersion } from "./bumpVersion.js";

describe("bumpVersion", () => {
    const version = { major: 1, minor: 2, patch: 3, format: "alpha", code: 4 };

    it("increments the selected component and resets the ones after it", () => {
        expect(bumpVersion(version, "major")).toEqual({ major: 2, minor: 0, patch: 0 });
        expect(bumpVersion(version, "minor")).toEqual({ major: 1, minor: 3, patch: 0 });
        expect(bumpVersion(version, "patch")).toEqual({ major: 1, minor: 2, patch: 4 });
    });
});
