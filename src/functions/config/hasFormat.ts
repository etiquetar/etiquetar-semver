import type { VersionConfig } from "../../types/config/index.js";
import { resolveConfig } from "./resolveConfig.js";

/** Whether a named format is defined in the given or active config. */
export function hasFormat(name: string, config?: VersionConfig): boolean {
    const formats = resolveConfig(config).formats;
    return formats !== undefined && Object.hasOwn(formats, name);
}
