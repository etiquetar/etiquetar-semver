import { BASE_TAGS, type BaseTag } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";

/** Return a new version with the selected component incremented and later ones reset. */
export function bumpVersion(version: Version, component: BaseTag): Version {
    const core = { major: version.major, minor: version.minor, patch: version.patch };
    const incremented = { ...core, [component]: core[component] + 1 };
    const later = BASE_TAGS.slice(BASE_TAGS.indexOf(component) + 1);
    const reset = Object.fromEntries(later.map((tag) => [tag, 0]));
    return { ...incremented, ...reset };
}
