import type { CliArgs } from "../../../types/cli/index.js";
import { BASE_TAGS, type BaseTag, HIDE_VALUES } from "../../../types/config/index.js";

/** Parse `--config/-c`, one component flag, optional `--hide` and the version. */
export function parseArgs(argv: string[]): CliArgs {
    let config: string | undefined;
    let component: BaseTag | undefined;
    let hide: CliArgs["hide"];
    let version: string | undefined;

    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];

        if (arg === "-c" || arg === "--config" || arg.startsWith("--config=")) {
            const value = arg.startsWith("--config=")
                ? arg.slice("--config=".length)
                : argv[++index];
            if (!value) {
                throw new Error(`${arg.split("=")[0]} requires a path`);
            }
            config = value;
            continue;
        }

        if (arg === "--hide" || arg.startsWith("--hide=")) {
            const value = arg.startsWith("--hide=") ? arg.slice("--hide=".length) : argv[++index];
            const selected = value ? HIDE_VALUES.find((option) => option === value) : undefined;
            if (!selected) {
                throw new Error(`--hide requires one of ${HIDE_VALUES.join(", ")}`);
            }
            if (hide) {
                throw new Error("only one --hide flag is allowed");
            }
            hide = selected;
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
    return {
        component,
        version,
        ...(config ? { config } : {}),
        ...(hide ? { hide } : {}),
    };
}
