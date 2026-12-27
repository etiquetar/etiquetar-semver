import type { VersionConfig } from "../../types/config/index.js";
import { formatTags, readConfig, readConfigFile } from "../config/index.js";
import { formatVersion, nextVersion, readVersion } from "../version/index.js";
import { parseArgs } from "./args/index.js";

/** Optional configuration object for a single CLI call. */
export interface RunCliOptions {
    config?: VersionConfig;
}

/**
 * Run the CLI with the given arguments and return the formatted version.
 *
 * @deprecated Use the `functions` API (`nextVersion`, `parseConfig`,
 * `readVersion`, `formatVersion`) instead. `runCli` remains exported for
 * backwards compatibility and will be removed in a future major release.
 */
export function runCli(argv: string[], options: RunCliOptions = {}): string {
    const args = parseArgs(argv);
    const config = options.config ?? (args.config ? readConfigFile(args.config) : readConfig());
    const effective = args.hide ? { ...config, hide: args.hide } : config;

    if (args.component) {
        if (!formatTags(effective).includes(args.component)) {
            throw new Error(
                `'--${args.component}' is not available: '{${args.component}}' is not in version.format`,
            );
        }
        return nextVersion(args.version, { bump: args.component }, { config: effective });
    }

    if (args.format) {
        return nextVersion(args.version, { format: args.format }, { config: effective });
    }

    return formatVersion(readVersion(args.version, effective), effective);
}
