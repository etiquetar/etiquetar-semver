import { beforeEach, describe, expect, it } from "vitest";
import { getHide, loadConfig, parseConfig, resetConfig } from "../config/index.js";
import { nextVersion } from "./nextVersion.js";

const config = {
    format: "{major}.{minor}.{patch}",
    formats: { release: "v{version}", alpha: "{version}-alpha.{code}" },
};

describe("nextVersion", () => {
    beforeEach(() => resetConfig());

    it("bumps a component with the active config", () => {
        loadConfig(config);
        expect(nextVersion("1.2.3", { bump: "minor" })).toBe("1.3.0");
    });

    it("retags a named format and renders it", () => {
        loadConfig(config);
        expect(nextVersion("1.2.3", { format: "alpha" })).toBe("1.2.3-alpha.1");
        expect(nextVersion("1.2.3-alpha.4", { format: "alpha" })).toBe("1.2.3-alpha.5");
    });

    it("uses explicit config and hide without touching global state", () => {
        loadConfig({ hide: "minor" });

        expect(
            nextVersion("1.2.3", { bump: "major" }, { config: parseConfig(config), hide: "patch" }),
        ).toBe("2.0");
        expect(getHide()).toBe("minor");
    });

    it("clears a configured hide with null", () => {
        const hidden = parseConfig({ ...config, hide: "patch" });

        expect(nextVersion("1.2.3", { bump: "major" }, { config: hidden })).toBe("2.0");
        expect(nextVersion("1.2.3", { bump: "major" }, { config: hidden, hide: null })).toBe(
            "2.0.0",
        );
    });

    it("promotes a prerelease to the stable core on bump", () => {
        expect(
            nextVersion("1.2.3-alpha.4", { bump: "patch" }, { config: parseConfig(config) }),
        ).toBe("1.2.4");
    });

    it("propagates input and format errors", () => {
        expect(() =>
            nextVersion("nope", { bump: "patch" }, { config: parseConfig(config) }),
        ).toThrow(/Cannot read version/);
        expect(() =>
            nextVersion("1.2.3", { format: "missing" }, { config: parseConfig(config) }),
        ).toThrow(/unknown format/);
    });
});
