import type { CliArgs } from "../../../types/cli/index.js";
import { BASE_TAGS, type BaseTag, HIDE_VALUES } from "../../../types/config/index.js";

interface OptionValue {
    name: string;
    value: string | undefined;
    takesNext: boolean;
}

/** Read `--name value`, `--name=value` or `-c value`, or return undefined for other args. */
function optionValue(arg: string, name: string, next: string | undefined): OptionValue | undefined {
    if (arg === name) {
        return { name, value: next, takesNext: true };
    }
    if (name.startsWith("--") && arg.startsWith(`${name}=`)) {
        return { name, value: arg.slice(name.length + 1), takesNext: false };
    }
    return undefined;
}

/** Parse `--config/-c`, one component flag, optional `--hide` and the version. */
export function parseArgs(argv: string[]): CliArgs {
    let config: string | undefined;
    let component: BaseTag | undefined;
    let hide: CliArgs["hide"];
    let version: string | undefined;

    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        const next = argv[index + 1];

        const configOption = optionValue(arg, "-c", next) ?? optionValue(arg, "--config", next);
        if (configOption) {
            index += configOption.takesNext ? 1 : 0;
            if (!configOption.value) {
                throw new Error(`${configOption.name} requires a path`);
            }
            config = configOption.value;
            continue;
        }

        const hideOption = optionValue(arg, "--hide", next);
        if (hideOption) {
            index += hideOption.takesNext ? 1 : 0;
            const selected = hideOption.value
                ? HIDE_VALUES.find((option) => option === hideOption.value)
                : undefined;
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
