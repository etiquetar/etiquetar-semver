import { beforeEach, describe, expect, it } from "vitest";
import { formatNames, hasFormat, loadConfig, parseConfig, resetConfig } from "./index.js";

describe("formatNames and hasFormat", () => {
    beforeEach(() => resetConfig());

    it("handles absent and empty formats", () => {
        expect(formatNames()).toEqual([]);
        expect(hasFormat("alpha")).toBe(false);
        expect(formatNames(parseConfig({ formats: {} }))).toEqual([]);
    });

    it("returns sorted names and looks them up", () => {
        const config = { formats: { zeta: "z{version}", alpha: "a{version}" } };

        expect(formatNames(parseConfig(config))).toEqual(["alpha", "zeta"]);
        expect(hasFormat("alpha", parseConfig(config))).toBe(true);
        expect(hasFormat("missing", parseConfig(config))).toBe(false);
    });

    it("uses the active config when none is supplied", () => {
        loadConfig({ formats: { alpha: "a{version}" } });
        expect(formatNames()).toEqual(["alpha"]);
        expect(hasFormat("alpha")).toBe(true);
    });
});
