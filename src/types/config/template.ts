/**
 * The useful part of one template scan. Produced by `analyzeTemplate` and
 * consumed by format validation and splitting.
 */
export interface TemplateInfo {
    prefix: string;
    placeholders: string[];
    separators: string[];
    suffix: string;
}

/** Result of scanning a template: either its parts or the first syntax error. */
export type PlaceholderAnalysis = (TemplateInfo & { ok: true }) | { ok: false; message: string };
