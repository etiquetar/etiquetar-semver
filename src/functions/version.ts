import type { BaseTag, Hide, VersionConfig } from "../types/config/index.js";
import {
    analyzeTemplate,
    BASE_TAGS,
    hiddenTags,
    NAMED_FORMAT_TAGS,
} from "../types/config/index.js";
import type { Version } from "../types/version.js";
import { UnknownFormatError, UnreadableVersionError } from "./errors.js";
import { parseFormat, renderParts, templateMatcher } from "./template.js";

/** The supported version changes: a component bump or a named format. */
export type VersionChange = { bump: BaseTag } | { format: string };

/** Per-call override of `version.hide`; `null` removes it. */
export interface NextVersionOptions {
    hide?: Hide | null;
}

interface Candidate {
    template: string;
    format?: string;
    regex: RegExp;
}

function coreTemplates(config: VersionConfig): string[] {
    const parsed = parseFormat(config.format);
    const parts = (hide: Hide | undefined) => {
        const hidden = hiddenTags(hide);
        return parsed.parts.filter((part) => !hidden.includes(part.tag));
    };
    const full = renderParts(parts(undefined), parsed.suffix, (tag) => `{${tag}}`);
    const shortened = renderParts(parts(config.hide), parsed.suffix, (tag) => `{${tag}}`);
    return shortened === full ? [full] : [full, shortened];
}

/** All matchers, most specific template first so reading is unambiguous. */
function versionCandidates(config: VersionConfig): Candidate[] {
    const named = Object.entries(config.formats ?? {}).sort((a, b) => b[1].length - a[1].length);
    const candidates = new Map<string, Candidate>();
    const add = (template: string, format?: string): void => {
        if (!candidates.has(template)) {
            candidates.set(template, { template, format, regex: templateMatcher(template) });
        }
    };
    for (const base of coreTemplates(config)) {
        add(base);
        for (const [format, template] of named) {
            add(template.replace("{version}", base), format);
        }
    }
    return [...candidates.values()];
}

export function tryReadVersion(
    input: string,
    config: VersionConfig,
): { ok: true; version: Version } | { ok: false; templates: string[] } {
    const candidates = versionCandidates(config);
    for (const { format, regex } of candidates) {
        const groups = regex.exec(input)?.groups;
        if (!groups) {
            continue;
        }
        const version: Version = {
            major: Number(groups.major ?? 0),
            minor: Number(groups.minor ?? 0),
            patch: Number(groups.patch ?? 0),
        };
        if (format) {
            version.format = format;
        }
        if (groups.code) {
            version.code = Number(groups.code);
        }
        return { ok: true, version };
    }
    return { ok: false, templates: candidates.map((candidate) => candidate.template) };
}

export function readVersion(input: string, config: VersionConfig): Version {
    const result = tryReadVersion(input, config);
    if (!result.ok) {
        throw new UnreadableVersionError(input, result.templates);
    }
    return result.version;
}

function bumpVersion(version: Version, component: BaseTag): Version {
    const bumped: Version = { major: version.major, minor: version.minor, patch: version.patch };
    bumped[component] += 1;
    for (const tag of BASE_TAGS.slice(BASE_TAGS.indexOf(component) + 1)) {
        bumped[tag] = 0;
    }
    return bumped;
}

function namedTemplate(name: string, config: VersionConfig): string {
    const template = config.formats?.[name];
    if (template === undefined) {
        throw new UnknownFormatError(name, Object.keys(config.formats ?? {}).sort());
    }
    return template;
}

function retagVersion(version: Version, format: string, config: VersionConfig): Version {
    const template = namedTemplate(format, config);
    const info = analyzeTemplate(template);
    const usesCode = info.ok && info.placeholders.includes("code");
    const code = version.format === format ? (version.code ?? 0) + 1 : 1;
    return {
        major: version.major,
        minor: version.minor,
        patch: version.patch,
        format,
        ...(usesCode ? { code } : {}),
    };
}

export function formatVersion(version: Version, config: VersionConfig): string {
    const parsed = parseFormat(config.format);
    const hidden = hiddenTags(config.hide);
    const allZero = hidden.every((tag) => version[tag] === 0);
    const parts = allZero
        ? parsed.parts.filter((part) => !hidden.includes(part.tag))
        : parsed.parts;
    return renderParts(parts, parsed.suffix, (tag) => String(version[tag]));
}

function formatNamedVersion(version: Version, name: string, config: VersionConfig): string {
    const template = namedTemplate(name, config);
    const info = analyzeTemplate(template);
    if (!info.ok) {
        throw new Error(`invalid named format: ${info.message}`);
    }
    const parts = info.placeholders.map((tag, index) => ({
        tag,
        separator: index === 0 ? info.prefix : (info.separators[index - 1] ?? ""),
    }));
    return renderParts(parts, info.suffix, (tag) => {
        if (!NAMED_FORMAT_TAGS.includes(tag as (typeof NAMED_FORMAT_TAGS)[number])) {
            throw new Error(`unknown tag '{${tag}}' in named format`);
        }
        switch (tag) {
            case "version":
                return formatVersion(version, config);
            case "code":
                return String(version.code ?? 1);
            case "major":
            case "minor":
            case "patch":
                return String(version[tag]);
            default:
                throw new Error(`unknown tag '{${tag}}' in named format`);
        }
    });
}

/**
 * Read `current`, apply one bump or named-format change, and render the next
 * version string. Pure: never reads or writes global state.
 */
export function nextVersion(
    current: string,
    change: VersionChange,
    config: VersionConfig,
    options: NextVersionOptions = {},
): string {
    const effective =
        options.hide === null
            ? ({ ...config, hide: undefined } satisfies VersionConfig)
            : options.hide
              ? ({ ...config, hide: options.hide } satisfies VersionConfig)
              : config;

    const initial = readVersion(current, effective);
    if ("bump" in change) {
        if (!parseFormat(effective.format).parts.some((part) => part.tag === change.bump)) {
            throw new Error(
                `'--${change.bump}' is not available: '{${change.bump}}' is not in version.format`,
            );
        }
        return formatVersion(bumpVersion(initial, change.bump), effective);
    }
    const version = retagVersion(initial, change.format, effective);
    return formatNamedVersion(version, change.format, effective);
}
