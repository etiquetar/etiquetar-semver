#!/usr/bin/env node
import { readConfig } from "@function/config.js";
import { formatVersion, nextVersion, readVersion } from "@function/version.js";
import { parseArgs } from "./cli/args.js";
import { formatTags } from "./cli/formatTags.js";

function run(argv: string[]): string {
    const args = parseArgs(argv);
    const base = readConfig(args.config);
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

try {
    console.log(run(process.argv.slice(2)));
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
