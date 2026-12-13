import { beforeEach, describe, expect, it } from "vitest";
import { loadConfig, resetConfig } from "../../config/index.js";
import { formatVersion } from "./formatVersion.js";

describe("formatVersion", () => {
    beforeEach(() => resetConfig());

    it("renders the active base format", () => {
        loadConfig();
        expect(formatVersion({ major: 1, minor: 2, patch: 3 })).toBe("1.2.3");

        loadConfig({ format: "v{major}_{minor}.{patch}!" });
        expect(formatVersion({ major: 1, minor: 2, patch: 3 })).toBe("v1_2.3!");
    });

    it("drops hidden components with their separators when they are zero", () => {
        loadConfig({ hide: "patch" });
        expect(formatVersion({ major: 1, minor: 2, patch: 0 })).toBe("1.2");
        expect(formatVersion({ major: 1, minor: 2, patch: 3 })).toBe("1.2.3");

        loadConfig({ hide: "minor" });
        expect(formatVersion({ major: 1, minor: 0, patch: 0 })).toBe("1");
        expect(formatVersion({ major: 1, minor: 0, patch: 3 })).toBe("1.0.3");
        expect(formatVersion({ major: 1, minor: 2, patch: 0 })).toBe("1.2.0");
    });

    it("renders only the tags present in a partial format", () => {
        loadConfig({ format: "{major}.{minor}" });
        expect(formatVersion({ major: 1, minor: 2, patch: 0 })).toBe("1.2");
    });
});
