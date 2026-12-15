import { BASE_TAGS, type BaseTag, type Hide } from "../../types/config/tags.js";

/** Tags removed by `hide`: the selected one and every less significant one. */
export function hiddenTags(hide: Hide | undefined): readonly BaseTag[] {
    return hide ? BASE_TAGS.slice(BASE_TAGS.indexOf(hide)) : [];
}
