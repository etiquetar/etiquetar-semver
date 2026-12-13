import { beforeEach, describe, expect, it } from "vitest";
import { getConfig, getFormats, getHide, resetConfig } from "../index.js";
import { loadTomlConfig } from "./toml.js";

const source = `
[version]
format = "{major}.{minor}.{patch}"
hide = "patch"

[version.formats]
alpha = "{version}-alpha.{code}"
`;

describe("loadTomlConfig", () => {
    beforeEach(() => resetConfig());

    it("loads the version table of a TOML document", () => {
        const config = loadTomlConfig(source);

        expect(getConfig()).toBe(config);
        expect(getHide()).toBe("patch");
        expect(getFormats()).toEqual({ alpha: "{version}-alpha.{code}" });
    });

    it("uses the built-in default when the document has no version table", () => {
        const config = loadTomlConfig('other = "value"\n');

        expect(config.hide).toBeUndefined();
        expect(config.formats).toBeUndefined();
        expect(getConfig()).toBe(config);
    });

    it("rejects invalid TOML", () => {
        expect(() => loadTomlConfig("[version\n")).toThrow();
    });

    it("rejects invalid config inside the version table", () => {
        expect(() => loadTomlConfig('[version]\nformat = "{major}{minor}.{patch}"\n')).toThrow();
    });
});
