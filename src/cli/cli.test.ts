import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseYamlDocument } from "@function/config.js";
import { formatVersion, nextVersion, readVersion } from "@function/version.js";
import { afterEach, describe, expect, it } from "vitest";
import { parseArgs } from "./args.js";
import { formatTags } from "./formatTags.js";

const directories: string[] = [];

function configFile(content: string): string {
    const dir = mkdtempSync(join(tmpdir(), "etiquetar-cli-"));
    directories.push(dir);
    const path = join(dir, "etiquetar.yml");
    writeFileSync(path, content, "utf8");
    return path;
}

afterEach(() => {
    while (directories.length > 0) {
        const dir = directories.pop();
        if (dir) {
            rmSync(dir, { recursive: true, force: true });
        }
    }
});

/** Same flow as src/cli.ts, exercised directly without spawning a process. */
function run(argv: string[]): string {
    const args = parseArgs(argv);
    const base = args.config
        ? parseYamlDocument(readFileSync(args.config, "utf8"))
        : parseYamlDocument("version: {}");
    const config = args.hide ? { ...base, hide: args.hide } : base;

    if (args.component) {
        if (!formatTags(config).includes(args.component)) {
            throw new Error(
                `'--${args.component}' is not available: '{${args.component}}' is not in version.format`,
            );
        }
        return nextVersion(args.version, { bump: args.component }, config);
    }
    if (args.format) {
        return nextVersion(args.version, { format: args.format }, config);
    }
    return formatVersion(readVersion(args.version, config), config);
}

describe("CLI flow", () => {
    it("renders unchanged without a change flag", () => {
        expect(run(["1.2.3"])).toBe("1.2.3");
    });

    it("bumps, hides and uses a named format", () => {
        expect(run(["--patch", "1.2.3"])).toBe("1.2.4");
        expect(run(["--major", "1.2.3", "--hide", "patch"])).toBe("2.0");
        expect(
            run([
                "--format",
                "alpha",
                "1.2.3",
                "-c",
                configFile("version:\n    formats:\n        alpha: '{version}-alpha.{code}'\n"),
            ]),
        ).toBe("1.2.3-alpha.1");
    });

    it("uses hide from the config file and rejects unavailable components", () => {
        const path = configFile("version:\n    format: '{major}.{minor}'\n");
        expect(run(["-c", path, "--major", "1.2"])).toBe("2.0");
        expect(() => run(["-c", path, "--patch", "1.2"])).toThrow(/not available/);
    });
});
