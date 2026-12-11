import { formatTags, loadConfigFile } from "../config/index.js";
import { bumpVersion } from "../version/bumpVersion.js";
import { formatVersion } from "../version/formatVersion.js";
import { readVersion } from "../version/index.js";
import { parseArgs } from "./parseArgs.js";

/** Run the CLI with the given arguments and return the formatted version. */
export function runCli(argv: string[]): string {
    const args = parseArgs(argv);
    if (args.config) {
        loadConfigFile(args.config);
    }

    if (!formatTags().includes(args.component)) {
        throw new Error(
            `'--${args.component}' is not available: '{${args.component}}' is not in version.format`,
        );
    }

    return formatVersion(bumpVersion(readVersion(args.version), args.component));
}
