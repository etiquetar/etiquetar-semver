import type { BaseTag } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";

/** Return a new version with the selected component incremented. */
export function bumpVersion(version: Version, component: BaseTag): Version {
    switch (component) {
        case "major":
            return { major: version.major + 1, minor: 0, patch: 0 };
        case "minor":
            return { major: version.major, minor: version.minor + 1, patch: 0 };
        case "patch":
            return { major: version.major, minor: version.minor, patch: version.patch + 1 };
    }
}
