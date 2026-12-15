import type { VersionConfig } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { resolveConfig } from "../../config/resolveConfig.js";
import { unreadableVersionMessage } from "../errors/versionErrorMessage.js";
import { versionCandidates } from "./versionCandidates.js";

export type ReadVersionResult = { ok: true; version: Version } | { ok: false; reason: string };

/** Read external input without throwing, reporting the reason on failure. */
export function tryReadVersion(input: string, config?: VersionConfig): ReadVersionResult {
    for (const { format, regex } of versionCandidates(resolveConfig(config))) {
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
        return { ok: true, version };
    }

    return { ok: false, reason: unreadableVersionMessage(input) };
}
