import type { VersionConfig } from "../../../types/config/index.js";
import { coreTemplates } from "../template/coreTemplates.js";
import { templateMatcher } from "../template/templateMatcher.js";

export interface VersionCandidate {
    template: string;
    format?: string;
    regex: RegExp;
}

/** All matchers, longest format first so the most specific one wins. */
export function versionCandidates(config: VersionConfig): VersionCandidate[] {
    const named = Object.entries(config.formats ?? {}).sort((a, b) => b[1].length - a[1].length);
    const candidates = new Map<string, VersionCandidate>();

    const add = (template: string, format?: string): void => {
        if (candidates.has(template)) {
            return;
        }
        candidates.set(template, { template, format, regex: templateMatcher(template) });
    };

    for (const base of coreTemplates(config)) {
        add(base);
        for (const [format, template] of named) {
            add(template.replaceAll("{version}", base), format);
        }
    }
    return [...candidates.values()];
}
