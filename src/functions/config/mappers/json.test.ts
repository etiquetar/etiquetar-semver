import { beforeEach, describe, expect, it } from "vitest";
import { getConfig, getFormats, getHide, resetConfig } from "../index.js";
import { loadJsonConfig } from "./json.js";

const source = JSON.stringify({
    version: {
        format: "{major}.{minor}.{patch}",
        formats: { alpha: "{version}-alpha.{code}" },
        hide: "patch",
    },
});

describe("loadJsonConfig", () => {
    beforeEach(() => resetConfig());

    it("loads the version section of a JSON document", () => {
        const config = loadJsonConfig(source);

        expect(getConfig()).toBe(config);
        expect(getHide()).toBe("patch");
        expect(getFormats()).toEqual({ alpha: "{version}-alpha.{code}" });
    });

    it("uses the built-in default when the document has no version key", () => {
        const config = loadJsonConfig('{"other": "value"}');

        expect(config.hide).toBeUndefined();
        expect(config.formats).toBeUndefined();
        expect(getConfig()).toBe(config);
    });

    it("rejects invalid JSON", () => {
        expect(() => loadJsonConfig("{ broken")).toThrow();
    });

    it("rejects a document that is not an object", () => {
        expect(() => loadJsonConfig("[]")).toThrow(/must be an object/);
        expect(() => loadJsonConfig("null")).toThrow(/must be an object/);
    });

    it("rejects invalid config inside the version key", () => {
        expect(() => loadJsonConfig('{"version": {"format": "{major}{minor}.{patch}"}}')).toThrow();
    });
});
