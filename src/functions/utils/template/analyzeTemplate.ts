import { PLACEHOLDER_NAME } from "../../../types/config/tags.js";
import type { PlaceholderAnalysis } from "../../../types/config/template.js";

/**
 * Analyzes a template and extracts its literal segments and placeholders.
 *
 * `prefix` is the text before the first placeholder.
 * `separators[i]` is the text between placeholders `i` and `i + 1`.
 * `suffix` is the text after the last placeholder.
 *
 * Duplicate placeholders are preserved for validation by callers.
 */
export function analyzeTemplate(template: string): PlaceholderAnalysis {
    const placeholders: string[] = [];
    const separators: string[] = [];

    let cursor = 0;
    let literalStart = 0;
    let prefix = "";

    while (cursor < template.length) {
        const char = template[cursor];

        if (char === "}") {
            return {
                ok: false,
                message: `unexpected '}' at index ${cursor}`,
            };
        }

        if (char !== "{") {
            cursor++;
            continue;
        }

        const end = template.indexOf("}", cursor + 1);

        if (end === -1) {
            return {
                ok: false,
                message: `unclosed '{' at index ${cursor}`,
            };
        }

        const name = template.slice(cursor + 1, end);

        if (!PLACEHOLDER_NAME.test(name)) {
            return {
                ok: false,
                message: `invalid placeholder name '{${name}}' at index ${cursor}`,
            };
        }

        const literal = template.slice(literalStart, cursor);

        if (placeholders.length === 0) {
            prefix = literal;
        } else {
            separators.push(literal);
        }

        placeholders.push(name);

        cursor = end + 1;
        literalStart = cursor;
    }

    return {
        ok: true,
        prefix,
        placeholders,
        separators,
        suffix: template.slice(literalStart),
    };
}
