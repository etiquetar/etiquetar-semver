import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { getHide, loadConfig, loadConfigFile, readConfigFile, resetConfig } from "./index.js";

const directory = mkdtempSync(join(tmpdir(), "etiquetar-read-config-"));
const path = join(directory, "config.yml");
writeFileSync(path, "version:\n    hide: minor\n");

describe("readConfigFile", () => {
    beforeEach(() => resetConfig());

    it("parses a file without changing the active config", () => {
        loadConfig({ hide: "patch" });

        expect(readConfigFile(path).hide).toBe("minor");
        expect(getHide()).toBe("patch");
    });

    it("reports a missing extension even in a dotted directory", () => {
        const dotted = mkdtempSync(join(tmpdir(), "etiquetar.v2-dir-"));
        const file = join(dotted, "config");
        writeFileSync(file, "version: {}\n");

        expect(() => readConfigFile(file)).toThrow(/has no extension/);
    });

    it("keeps loadConfigFile as the global variant", () => {
        expect(loadConfigFile(path).hide).toBe("minor");
        expect(getHide()).toBe("minor");
    });
});
