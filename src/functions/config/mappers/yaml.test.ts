import { beforeEach, describe, expect, it } from "vitest";
import { getConfig, getFormats, getHide, resetConfig } from "../index.js";
import { loadYamlConfig } from "./yaml.js";

const source = `
version:
    format: "{major}.{minor}.{patch}"
    formats:
        alpha: "{version}-alpha.{code}"
    hide: patch
`;

describe("loadYamlConfig", () => {
    beforeEach(() => resetConfig());

    it("loads the version section of a YAML document", () => {
        const config = loadYamlConfig(source);

        expect(getConfig()).toBe(config);
        expect(getHide()).toBe("patch");
        expect(getFormats()).toEqual({ alpha: "{version}-alpha.{code}" });
    });

    it("uses the built-in default when the document has no version key", () => {
        const config = loadYamlConfig("other: value\n");

        expect(config.hide).toBeUndefined();
        expect(config.formats).toBeUndefined();
        expect(getConfig()).toBe(config);
    });

    it("rejects invalid YAML", () => {
        expect(() => loadYamlConfig("version: [unclosed\n")).toThrow();
    });

    it("rejects a document that is not an object", () => {
        expect(() => loadYamlConfig("- one\n- two\n")).toThrow(/must be an object/);
        expect(() => loadYamlConfig("null\n")).toThrow(/must be an object/);
    });

    it("rejects invalid config inside the version key", () => {
        expect(() => loadYamlConfig("version:\n    format: '{major}{minor}.{patch}'\n")).toThrow();
    });
});
