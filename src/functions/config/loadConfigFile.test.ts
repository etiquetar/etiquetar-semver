import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getHide, resetConfig } from "./index.js";
import { loadConfigFile } from "./loadConfigFile.js";

const directory = mkdtempSync(join(tmpdir(), "etiquetar-config-"));

function file(name: string, source: string): string {
    const path = join(directory, name);
    writeFileSync(path, source);
    return path;
}

describe("loadConfigFile", () => {
    beforeEach(() => resetConfig());
    afterEach(() => resetConfig());

    it("dispatches by file extension", () => {
        loadConfigFile(file("config.yml", "version:\n    hide: patch\n"));
        expect(getHide()).toBe("patch");

        loadConfigFile(file("config.json", '{"version": {"hide": "minor"}}'));
        expect(getHide()).toBe("minor");

        loadConfigFile(file("config.toml", '[version]\nhide = "patch"\n'));
        expect(getHide()).toBe("patch");
    });

    it("rejects files without a supported extension", () => {
        expect(() => loadConfigFile(join(directory, "config.txt"))).toThrow(/unsupported/);
        expect(() => loadConfigFile(join(directory, "config"))).toThrow(/no extension/);
    });
});
