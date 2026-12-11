import { type VersionConfig, visibleParts } from "../../types/config/index.js";

/**
 * The base `format` as a template: the value that `{version}` stands for.
 * `applyHide` drops the optional components together with their separators.
 */
export function coreTemplate(config: VersionConfig, applyHide: boolean): string {
    const parts = applyHide ? visibleParts(config.format, config.hide) : config.format.parts;
    const body = parts.reduce((text, part) => `${text}${part.separator}{${part.tag}}`, "");
    return `${body}${config.format.suffix}`;
}
