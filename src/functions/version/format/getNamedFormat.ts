import type { VersionConfig } from "../../../types/config/index.js";
import { formatNames } from "../../config/index.js";
import { UnknownFormatError } from "../errors/index.js";

/** Resolve a named template or throw an error listing the available names. */
export function getNamedFormat(name: string, config: VersionConfig): string {
    const template = config.formats?.[name];
    if (template === undefined) {
        throw new UnknownFormatError(name, formatNames(config));
    }
    return template;
}
