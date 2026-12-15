import type { VersionConfig } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { resolveConfig } from "../../config/resolveConfig.js";
import { analyzeTemplate, renderParts } from "../../utils/index.js";
import { templateParts } from "../../utils/template/templateParts.js";
import { formatVersion } from "./formatVersion.js";
import { getNamedFormat } from "./getNamedFormat.js";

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
    return renderNamedTemplate(getNamedFormat(name, resolved), version, resolved);
}

/** Render a parsed version using the named format it carries. */
export function renderVersion(version: Version, config?: VersionConfig): string {
    const resolved = resolveConfig(config);
    if (!version.format) {
        throw new Error("version has no named format");
    }
    return formatNamedVersion(version, version.format, resolved);
}
