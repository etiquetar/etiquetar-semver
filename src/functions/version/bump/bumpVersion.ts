import { BASE_TAGS, type BaseTag } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";

/** Return a new version with the selected component incremented and later ones reset. */
export function bumpVersion(version: Version, component: BaseTag): Version {
    const bumped: Version = { major: version.major, minor: version.minor, patch: version.patch };
    bumped[component] += 1;

    for (const tag of BASE_TAGS.slice(BASE_TAGS.indexOf(component) + 1)) {
        bumped[tag] = 0;
    }
    return bumped;
}
