import type { VersionConfig } from "../../../types/config/index.js";
import { coreTemplate } from "./coreTemplate.js";

/** The full core first, then the shortened one when `hide` changes it. */
export function coreTemplates(config: VersionConfig): string[] {
    const full = coreTemplate(config, false);
    const hidden = coreTemplate(config, true);
    return hidden === full ? [full] : [full, hidden];
}
