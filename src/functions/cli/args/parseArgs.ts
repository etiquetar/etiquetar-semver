import type { CliArgs } from "../../../types/cli/index.js";
import { BASE_TAGS, type BaseTag } from "../../../types/config/index.js";

/** Parse `--config/-c`, one component flag and the version string. */
export function parseArgs(argv: string[]): CliArgs {
    let config: string | undefined;
    let component: BaseTag | undefined;
    let version: string | undefined;

    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];

        if (arg === "-c" || arg === "--config") {
            config = argv[++index];
            if (!config) {
                throw new Error(`${arg} requires a path`);
            }
            continue;
        }
        if (arg.startsWith("--config=")) {
            config = arg.slice("--config=".length);
            if (!config) {
                throw new Error("--config requires a path");
            }
            continue;
        }

        const flag = arg.startsWith("--") ? arg.slice(2) : undefined;
        const selected = flag ? BASE_TAGS.find((tag) => tag === flag) : undefined;
        if (selected) {
            if (component) {
                throw new Error("only one component flag is allowed");
            }
            component = selected;
            continue;
        }

        if (version === undefined) {
            version = arg;
            continue;
        }
        throw new Error(`unexpected argument '${arg}'`);
    }

    if (!component) {
        throw new Error("expected one of --major, --minor or --patch");
    }
    if (version === undefined) {
        throw new Error("expected a version string");
    }
    return { component, version, ...(config ? { config } : {}) };
}
