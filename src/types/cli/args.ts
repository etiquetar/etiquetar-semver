import type { BaseTag, Hide } from "../config/index.js";

/** Parsed command line arguments for the `etiquetar` CLI. */
export interface CliArgs {
    config?: string;
    component?: BaseTag;
    format?: string;
    hide?: Hide;
    version: string;
}
