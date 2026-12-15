import type { VersionConfig } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { formatNames, hasFormat } from "../../config/index.js";
import { resolveConfig } from "../../config/resolveConfig.js";
import { analyzeTemplate, renderParts, templateParts } from "../../utils/index.js";
import { UnknownFormatError } from "../errors/index.js";
import { formatVersion } from "./formatVersion.js";

function renderNamedTemplate(template: string, version: Version, config: VersionConfig): string {
    const info = analyzeTemplate(template);
    if (!info.ok) {
        throw new Error(`invalid named format: ${info.message}`);
    }

    return renderParts(templateParts(info), info.suffix, (tag) => {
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

/** Render a version through a configured named format. */
export function formatNamedVersion(version: Version, name: string, config?: VersionConfig): string {
    const resolved = resolveConfig(config);
    const template = resolved.formats?.[name];
    if (!hasFormat(name, resolved) || template === undefined) {
        throw new UnknownFormatError(name, formatNames(resolved));
    }
    return renderNamedTemplate(template, version, resolved);
}

/** Render a parsed version using the named format it carries. */
export function renderVersion(version: Version, config?: VersionConfig): string {
    const resolved = resolveConfig(config);
    if (!version.format) {
        throw new Error("version has no named format");
    }
    return formatNamedVersion(version, version.format, resolved);
}
