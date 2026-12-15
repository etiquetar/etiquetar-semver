import { parse as parseToml } from "smol-toml";
import { parse as parseYaml } from "yaml";
import type { VersionConfig } from "../../../types/config/index.js";
import { loadVersionSection } from "./loadVersionSection.js";

/** Parse a JSON document into a validated config without changing global state. */
export function parseJsonConfig(source: string): VersionConfig {
    const content: unknown = JSON.parse(source);
    return loadVersionSection(content, "JSON");
}

/** Parse a YAML document into a validated config without changing global state. */
export function parseYamlConfig(source: string): VersionConfig {
    const content: unknown = parseYaml(source);
    return loadVersionSection(content, "YAML");
}

/** Parse a TOML document into a validated config without changing global state. */
export function parseTomlConfig(source: string): VersionConfig {
    const content: unknown = parseToml(source);
    return loadVersionSection(content, "TOML");
}
