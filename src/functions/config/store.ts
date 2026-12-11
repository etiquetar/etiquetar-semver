import type { VersionConfig } from "../../types/config/index.js";

let current: VersionConfig | undefined;

/** Replace the active configuration. */
export function setConfig(config: VersionConfig): void {
    current = config;
}

/** Return the loaded configuration, or undefined when none was loaded. */
export function getStoredConfig(): VersionConfig | undefined {
    return current;
}

/** Forget the loaded configuration. */
export function clearConfig(): void {
    current = undefined;
}
