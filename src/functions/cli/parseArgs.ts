import type { BaseTag } from "../../types/config/index.js";
import type { CliArgs } from "./cliArgs.js";

const COMPONENTS = ["major", "minor", "patch"];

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
        if (flag && COMPONENTS.includes(flag)) {
            if (component) {
                throw new Error("only one component flag is allowed");
            }
            component = flag as BaseTag;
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
