import type { BaseTag } from "../../types/config/index.js";

/** Parsed command line arguments for the `etiquetar` CLI. */
export interface CliArgs {
    config?: string;
    component: BaseTag;
    version: string;
}
