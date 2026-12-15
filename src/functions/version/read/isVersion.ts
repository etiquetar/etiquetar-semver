import type { Version } from "../../../types/version.js";

/** Narrow an unknown value to a parsed version. */
export function isVersion(value: unknown): value is Version {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
        typeof candidate.major === "number" &&
        typeof candidate.minor === "number" &&
        typeof candidate.patch === "number" &&
        (candidate.format === undefined || typeof candidate.format === "string") &&
        (candidate.code === undefined || typeof candidate.code === "number")
    );
}
