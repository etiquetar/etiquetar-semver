import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { getHide, loadConfig, resetConfig } from "../config/index.js";
import { runCli } from "./runCli.js";

describe("runCli", () => {
    beforeEach(() => resetConfig());

    it("bumps a component using the default config", () => {
        expect(runCli(["--major", "1.2.3"])).toBe("2.0.0");
        expect(runCli(["--minor", "1.2.3"])).toBe("1.3.0");
        expect(runCli(["--patch", "1.2.3"])).toBe("1.2.4");
    });

    it("hides only components that become zero", () => {
        expect(runCli(["--major", "1.2.3", "--hide", "patch"])).toBe("2.0");
        expect(runCli(["--major", "1.2.3", "--hide=minor"])).toBe("2");
        expect(runCli(["--patch", "1.2.3", "--hide", "patch"])).toBe("1.2.4");
    });

    it("lets --hide override the config file", () => {
        const directory = mkdtempSync(join(tmpdir(), "etiquetar-cli-"));
        const path = join(directory, "config.yml");
        writeFileSync(path, "version:\n    hide: minor\n");

        expect(runCli(["-c", path, "--major", "1.2.3"])).toBe("2");
        expect(runCli(["-c", path, "--major", "1.2.3", "--hide", "patch"])).toBe("2.0");
    });

    it("uses an optional config file", () => {
        const directory = mkdtempSync(join(tmpdir(), "etiquetar-cli-"));
        const path = join(directory, "config.yml");
        writeFileSync(path, 'version:\n    format: "{major}.{minor}"\n');

        expect(runCli(["--config", path, "--major", "1.2"])).toBe("2.0");
    });

    it("does not leak configuration between consecutive runs", () => {
        const directory = mkdtempSync(join(tmpdir(), "etiquetar-cli-"));
        const path = join(directory, "config.yml");
        writeFileSync(path, "version:\n    hide: minor\n");

        expect(runCli(["-c", path, "--major", "1.2.3"])).toBe("2");
        expect(getHide()).toBeUndefined();
        expect(runCli(["--patch", "1.2.3"])).toBe("1.2.4");
    });

    it("restores configuration loaded before a run", () => {
        loadConfig({ hide: "patch" });

        expect(runCli(["--major", "1.2.3"])).toBe("2.0");
        expect(getHide()).toBe("patch");
    });

    it("rejects a component that is not in the format", () => {
        const directory = mkdtempSync(join(tmpdir(), "etiquetar-cli-"));
        const path = join(directory, "config.yml");
        writeFileSync(path, 'version:\n    format: "{major}.{minor}"\n');

        expect(() => runCli(["-c", path, "--patch", "1.2"])).toThrow(/--patch.*not available/);
    });
});
