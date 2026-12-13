import { beforeEach, describe, expect, it } from "vitest";
import { loadConfig, resetConfig } from "../../config/index.js";
import { versionCandidates } from "./versionCandidates.js";

describe("versionCandidates", () => {
    beforeEach(() => resetConfig());

    it("keeps the first named format when two templates are identical", () => {
        const config = loadConfig({
            formats: { alpha: "v{version}", beta: "v{version}" },
        });

        const named = versionCandidates(config).filter(({ format }) => format);
        expect(named).toEqual([
            { template: "v{major}.{minor}.{patch}", format: "alpha", regex: expect.any(RegExp) },
        ]);
    });

    it("tries the full core before the hidden one", () => {
        const config = loadConfig({ hide: "patch" });

        expect(versionCandidates(config).map(({ template }) => template)).toEqual([
            "{major}.{minor}.{patch}",
            "{major}.{minor}",
        ]);
    });
});
