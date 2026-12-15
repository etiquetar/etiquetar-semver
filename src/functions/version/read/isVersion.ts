import type { Version } from "../../../types/version.js";

function isCount(value: unknown): boolean {
    return typeof value === "number" && Number.isInteger(value);
}

/** Narrow an unknown value to a parsed version. */
export function isVersion(value: unknown): value is Version {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
        isCount(candidate.major) &&
        isCount(candidate.minor) &&
        isCount(candidate.patch) &&
        (candidate.format === undefined || typeof candidate.format === "string") &&
        (candidate.code === undefined || isCount(candidate.code))
    );
}
