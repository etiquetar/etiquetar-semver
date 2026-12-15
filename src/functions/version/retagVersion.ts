import type { VersionConfig } from "../../types/config/index.js";
import type { Version } from "../../types/version.js";
import { formatNames, hasFormat } from "../config/index.js";
import { resolveConfig } from "../config/resolveConfig.js";
import { analyzeTemplate } from "../utils/index.js";
import { UnknownFormatError } from "./errors/index.js";
import { readVersion } from "./read/readVersion.js";

/** Advance a version into a named format, applying the `{code}` rules. */
export function retagVersion(
    version: string | Version,
    format: string,
    config?: VersionConfig,
): Version {
    const resolved = resolveConfig(config);
    const current = typeof version === "string" ? readVersion(version, resolved) : version;
    const template = resolved.formats?.[format];
    if (!hasFormat(format, resolved) || template === undefined) {
        throw new UnknownFormatError(format, formatNames(resolved));
    }

    const analysis = analyzeTemplate(template);
    const usesCode = analysis.ok && analysis.placeholders.includes("code");
    const code = current.format === format ? (current.code ?? 0) + 1 : 1;

    return {
        major: current.major,
        minor: current.minor,
        patch: current.patch,
        format,
        ...(usesCode ? { code } : {}),
    };
}
