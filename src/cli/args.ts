import type { BaseTag, Hide } from "../types/config/index.js";
import { formatNameSchema, HIDE_VALUES } from "../types/config/index.js";

/** Parsed arguments for the `etiquetar-semver` binary. */
export interface CliArgs {
    config?: string;
    component?: BaseTag;
    format?: string;
    hide?: Hide;
    version: string;
}

/** Parse CLI arguments, throwing a clear error on invalid input. */
export function parseArgs(argv: string[]): CliArgs {
    const { values, positionals } = parseTokenArgs(argv);

    const config = values.config;
    const format = values.format;
    const hide = values.hide;
    const component = values.major
        ? "major"
        : values.minor
          ? "minor"
          : values.patch
            ? "patch"
            : undefined;

    const changes = [component, format].filter(Boolean);
    if (changes.length > 1) {
        throw new Error("only one version change is allowed");
    }
    if (format && !formatNameSchema.safeParse(format).success) {
        throw new Error("--format requires a valid format name");
    }
    if (positionals.length !== 1) {
        throw new Error("expected exactly one version string");
    }

    return {
        version: positionals[0],
        ...(typeof config === "string" ? { config } : {}),
        ...(component ? { component } : {}),
        ...(typeof format === "string" ? { format } : {}),
        ...(hide ? { hide: hide as Hide } : {}),
    };
}

function parseTokenArgs(argv: string[]): {
    values: Record<string, string | boolean | undefined>;
    positionals: string[];
} {
    const values: Record<string, string | boolean | undefined> = {};
    const positionals: string[] = [];
    let componentFlags = 0;
    const options = {
        config: { type: "string" as const, short: "c" },
        format: { type: "string" as const },
        hide: { type: "string" as const },
        major: { type: "boolean" as const },
        minor: { type: "boolean" as const },
        patch: { type: "boolean" as const },
    };

    let index = 0;
    while (index < argv.length) {
        const arg = argv[index];
        if (arg === "--") {
            positionals.push(...argv.slice(index + 1));
            break;
        }
        const match = /^--([a-z-]+)(?:=(.*))?$/.exec(arg);
        if (match && match[1] in options) {
            const name = match[1];
            const option = options[name as keyof typeof options];
            if (option.type === "boolean") {
                if (match[2] !== undefined) {
                    throw new Error(`--${name} takes no value`);
                }
                componentFlags++;
                if (componentFlags > 1) {
                    throw new Error("only one version change is allowed");
                }
                values[name] = true;
            } else {
                const value = match[2] ?? argv[++index];
                if (!value || value.startsWith("-")) {
                    throw new Error(`--${name} requires a value`);
                }
                if (values[name] !== undefined) {
                    throw new Error(`only one --${name} flag is allowed`);
                }
                values[name] = value;
            }
            index++;
            continue;
        }
        if (arg === "-c") {
            const value = argv[++index];
            if (!value || value.startsWith("-")) {
                throw new Error("-c requires a path");
            }
            if (values.config !== undefined) {
                throw new Error("only one --config flag is allowed");
            }
            values.config = value;
            index++;
            continue;
        }
        if (arg.startsWith("-")) {
            throw new Error(`unexpected argument '${arg}'`);
        }
        positionals.push(arg);
        index++;
    }

    const allowedHides: readonly string[] = HIDE_VALUES;
    if (values.hide !== undefined && !allowedHides.includes(String(values.hide))) {
        throw new Error(`--hide requires one of ${HIDE_VALUES.join(", ")}`);
    }
    if (
        values.config !== undefined &&
        values.config !== "" &&
        String(values.config).startsWith("-")
    ) {
        throw new Error("--config requires a path");
    }
    return { values, positionals };
}
