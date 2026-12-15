import { beforeEach, describe, expect, it } from "vitest";
import {
    formatTags,
    getConfig,
    getFormat,
    getFormats,
    getHide,
    getVisibleParts,
    loadConfig,
    resetConfig,
    setHide,
} from "./index.js";

const rawConfig = {
    format: "{major}.{minor}.{patch}",
    formats: { alpha: "{version}-alpha.{code}" },
    hide: "patch",
};

const defaultFormat = {
    parts: [
        { tag: "major", separator: "" },
        { tag: "minor", separator: "." },
        { tag: "patch", separator: "." },
    ],
    suffix: "",
};

describe("loadConfig and the accessors", () => {
    beforeEach(() => resetConfig());

    it("applies defaults and splits format when no input is given", () => {
        const config = loadConfig();

        expect(config.format).toEqual(defaultFormat);
        expect(config.formats).toBeUndefined();
        expect(config.hide).toBeUndefined();
    });

    it("stores the value it returns and exposes it through accessors", () => {
        const config = loadConfig(rawConfig);

        expect(getConfig()).toBe(config);
        expect(getFormat()).toBe(config.format);
        expect(getFormats()).toEqual(rawConfig.formats);
        expect(getHide()).toBe("patch");
    });

    it("removes a hidden tag together with its separator", () => {
        loadConfig(rawConfig);

        expect(getVisibleParts()).toEqual([
            { tag: "major", separator: "" },
            { tag: "minor", separator: "." },
        ]);
    });

    it("keeps all parts when hide is absent", () => {
        loadConfig();

        expect(getVisibleParts()).toHaveLength(3);
    });

    it("uses the built-in default before loading and after a reset", () => {
        expect(getConfig()).toEqual({ format: defaultFormat });
        expect(getFormat()).toEqual(defaultFormat);
        expect(getFormats()).toBeUndefined();
        expect(getHide()).toBeUndefined();

        loadConfig(rawConfig);
        resetConfig();
        expect(getConfig()).toEqual({ format: defaultFormat });
    });

    it("lists the base tags present in the format", () => {
        loadConfig({ format: "{major}-{patch}!" });

        expect(formatTags()).toEqual(["major", "patch"]);
    });

    it("applies hide to a version when one is supplied", () => {
        loadConfig(rawConfig);

        expect(getVisibleParts()).toEqual([
            { tag: "major", separator: "" },
            { tag: "minor", separator: "." },
        ]);
        expect(getVisibleParts(undefined, { major: 1, minor: 2, patch: 3 })).toHaveLength(3);
    });

    it("overrides hide globally", () => {
        setHide("minor");
        expect(getHide()).toBe("minor");
    });

    it("rejects invalid input", () => {
        expect(() => loadConfig({ format: "{major}{minor}.{patch}" })).toThrow();
    });
});
