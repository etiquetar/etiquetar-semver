import type { TemplateInfo } from "../../../types/config/template.js";

/** Turn a template scan into separator+placeholder parts in template order. */
export function templateParts(info: TemplateInfo): Array<{ tag: string; separator: string }> {
    return info.placeholders.map((tag, index) => ({
        tag,
        separator: index === 0 ? info.prefix : (info.separators[index - 1] ?? ""),
    }));
}
