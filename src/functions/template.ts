import {
    analyzeTemplate,
    type BaseTag,
    NAMED_FORMAT_TAGS,
    type ParsedFormat,
} from "../types/config/index.js";

export { analyzeTemplate };

/** Split a validated base format into separator+tag parts plus trailing suffix. */
export function parseFormat(template: string): ParsedFormat {
    const info = analyzeTemplate(template);
    if (!info.ok) {
        throw new Error(`invalid format: ${info.message}`);
    }
    const parts = info.placeholders.map((tag, index) => {
        if (tag !== "major" && tag !== "minor" && tag !== "patch") {
            throw new Error(`unknown base tag '{${tag}}' in format`);
        }
        return {
            tag: tag as BaseTag,
            separator: index === 0 ? info.prefix : (info.separators[index - 1] ?? ""),
        };
    });
    return { parts, suffix: info.suffix };
}

/** Render separator+value pairs in order, keeping the trailing suffix. */
export function renderParts<T extends string>(
    parts: readonly { separator: string; tag: T }[],
    suffix: string,
    value: (tag: T) => string,
): string {
    let body = "";
    for (const part of parts) {
        body += part.separator + value(part.tag);
    }
    return body + suffix;
}

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Whole-string matcher for a version template. Repeated tags back-reference
 * their first capture, so `{code}-{code}` only matches equal numbers.
 */
export function templateMatcher(template: string): RegExp {
    const info = analyzeTemplate(template);
    if (!info.ok) {
        throw new Error(`invalid version template '${template}': ${info.message}`);
    }
    const seen = new Set<string>();
    let body = escapeRegExp(info.prefix);
    info.placeholders.forEach((tag, index) => {
        if (!NAMED_FORMAT_TAGS.includes(tag as (typeof NAMED_FORMAT_TAGS)[number])) {
            throw new Error(`unknown tag '{${tag}}' in '${template}'`);
        }
        body += escapeRegExp(info.separators[index - 1] ?? "");
        body += seen.has(tag) ? `\\k<${tag}>` : `(?<${tag}>\\d+)`;
        seen.add(tag);
    });
    return new RegExp(`^${body}${escapeRegExp(info.suffix)}$`);
}
