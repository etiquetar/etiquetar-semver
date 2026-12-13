import { PLACEHOLDER_NAME } from "../../../types/config/tags.js";
import type { PlaceholderAnalysis } from "../../../types/config/template.js";

/**
 * One scan of a template, shared by validation and format splitting.
 *
 * `prefix` is the literal text before the first marker, `suffix` is the text
 * after the last one, and `separators[i]` is the literal text between marker
 * `i` and marker `i + 1`. Duplicate names are reported as duplicates; callers
 * decide what is valid for the field they are validating.
 */
export function analyzeTemplate(template: string): PlaceholderAnalysis {
    const placeholders: string[] = [];
    const separators: string[] = [];
    let prefix = "";
    let literal = "";
    let index = 0;

    while (index < template.length) {
        const char = template[index];

        if (char === "}") {
            return { ok: false, message: `unexpected '}' at index ${index}` };
        }

        if (char !== "{") {
            literal += char;
            index += 1;
            continue;
        }

        const end = template.indexOf("}", index + 1);
        if (end === -1) {
            return { ok: false, message: `unclosed '{' at index ${index}` };
        }

        const name = template.slice(index + 1, end);
        if (!PLACEHOLDER_NAME.test(name)) {
            return { ok: false, message: `invalid placeholder name '{${name}}' at index ${index}` };
        }

        if (placeholders.length === 0) {
            prefix = literal;
        } else {
            separators.push(literal);
        }
        placeholders.push(name);
        literal = "";
        index = end + 1;
    }

    return { ok: true, prefix, placeholders, separators, suffix: literal };
}
