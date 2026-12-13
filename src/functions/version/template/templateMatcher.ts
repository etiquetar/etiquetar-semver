import { BASE_TAGS } from "../../../types/config/index.js";
import { analyzeTemplate, escapeRegExp } from "../../utils/index.js";

const NUMBER_TAGS: readonly string[] = [...BASE_TAGS, "code"];

/**
 * Whole-string matcher for a version template. A repeated tag refers back to
 * its first capture, so `{code}-{code}` only matches equal numbers.
 */
export function templateMatcher(template: string): RegExp {
    const info = analyzeTemplate(template);
    if (!info.ok) {
        throw new Error(`invalid version template '${template}': ${info.message}`);
    }

    const body = info.placeholders.reduce((pattern, tag, index) => {
        if (!NUMBER_TAGS.includes(tag)) {
            throw new Error(`unknown tag '{${tag}}' in '${template}'`);
        }
        const separator = escapeRegExp(info.separators[index - 1] ?? "");
        const capture =
            info.placeholders.indexOf(tag) === index ? `(?<${tag}>\\d+)` : `\\k<${tag}>`;
        return pattern + separator + capture;
    }, escapeRegExp(info.prefix));

    return new RegExp(`^${body}${escapeRegExp(info.suffix)}$`);
}
