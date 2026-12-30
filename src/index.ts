export * from "@function/index.js";
export type {
    BaseTag,
    FormatPart,
    Hide,
    ParsedFormat,
    PlaceholderAnalysis,
    TemplateInfo,
    VersionConfig,
} from "./types/config/index.js";
export {
    BASE_TAGS,
    DEFAULT_FORMAT,
    FORMAT_NAME,
    HIDE_VALUES,
    NAMED_FORMAT_TAGS,
    namedFormatSchema,
    PLACEHOLDER_NAME,
    SEPARATOR,
    versionConfigSchema,
} from "./types/config/index.js";
export type { Version } from "./types/version.js";
