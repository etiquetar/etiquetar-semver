import { formatTags, loadConfigFile, resetConfig, setHide } from "../config/index.js";
import { getStoredConfig, setConfig } from "../config/store.js";
import { bumpVersion, formatVersion, readVersion } from "../version/index.js";
import { parseArgs } from "./args/index.js";

/** Run the CLI with the given arguments and return the formatted version. */
export function runCli(argv: string[]): string {
    const args = parseArgs(argv);
    const previous = getStoredConfig();

    try {
        if (args.config) {
            loadConfigFile(args.config);
        }
        if (args.hide) {
            setHide(args.hide);
        }

        if (!formatTags().includes(args.component)) {
            throw new Error(
                `'--${args.component}' is not available: '{${args.component}}' is not in version.format`,
            );
        }

        return formatVersion(bumpVersion(readVersion(args.version), args.component));
    } finally {
        resetConfig();
        if (previous) {
            setConfig(previous);
        }
    }
}
