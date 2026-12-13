import type { Version } from "../../../types/version.js";
import { readConfig } from "../../config/index.js";
import { versionCandidates } from "./versionCandidates.js";

/**
 * Read a version string with the active configuration (or the built-in
 * default). Hidden minor/patch may be absent and become 0; named formats add
 * `format` and, when the template uses `{code}`, its code.
 */
export function readVersion(input: string): Version {
    for (const { format, regex } of versionCandidates(readConfig())) {
        const groups = regex.exec(input)?.groups;
        if (!groups) {
            continue;
        }

        const version: Version = {
            major: Number(groups.major ?? 0),
            minor: Number(groups.minor ?? 0),
            patch: Number(groups.patch ?? 0),
        };
        if (format) {
            version.format = format;
        }
        if (groups.code) {
            version.code = Number(groups.code);
        }
        return version;
    }

    throw new Error(`Cannot read version '${input}' with the current configuration`);
}
