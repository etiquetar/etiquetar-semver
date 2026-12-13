import type { Version } from "../../../types/version.js";
import { readConfig } from "../../config/index.js";
import { versionCandidates } from "./versionCandidates.js";

/**
 * Read a version string with the active configuration (or the built-in
 * default). Hidden minor/patch may be absent and become 0; named formats add
 * `format` and, when the template uses `{code}`, its code.
 */
export function readVersion(input: string): Version {
    const match = versionCandidates(readConfig())
        .map((candidate) => ({ candidate, groups: candidate.regex.exec(input)?.groups }))
        .find(({ groups }) => groups !== undefined);

    if (!match?.groups) {
        throw new Error(`Cannot read version '${input}' with the current configuration`);
    }

    const { format } = match.candidate;
    const { groups } = match;
    return {
        major: Number(groups.major ?? 0),
        minor: Number(groups.minor ?? 0),
        patch: Number(groups.patch ?? 0),
        ...(format ? { format } : {}),
        ...(groups.code ? { code: Number(groups.code) } : {}),
    };
}
